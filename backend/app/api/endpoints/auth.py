from fastapi import APIRouter, Depends, HTTPException, status, Response, Cookie, Header, Request
from sqlalchemy.orm import Session
from fastapi.responses import HTMLResponse
import logging
import json

from sqlalchemy.exc import SQLAlchemyError

from app.config import settings
from app.database import get_db
from app.models.user import User
from app.schemas.user import UserResponse
from app.schemas.token import TokenResponse
from app.schemas.auth import RegisterRequest, LoginRequest
from app.schemas.auth_response import AuthResponse
from app.api.deps.deps import get_current_active_user
from app.api.deps.origin import validate_auth_origin
from app.core.oauth import oauth, get_google_user_info
from app.services.auth_service import (
    register_user,
    login_user,
    logout_user,
    refresh_access_session,
    google_authenticate_user,
    EmailAlreadyRegisteredError,
    UsernameAlreadyRegisteredError,
    RegistrationConflictError,
    InvalidCredentialsError,
    InvalidRefreshTokenError,
    InvalidCSRFTokenError,
    GoogleAccountLinkRequiredError,
)

logger = logging.getLogger(__name__)

router = APIRouter()

REFRESH_TOKEN_COOKIE = "refresh_token"
REFRESH_TOKEN_MAX_AGE = 30 * 24 * 60 * 60  # 30 days


def set_refresh_token_cookie(
    response: Response,
    refresh_token: str,
) -> None:
    response.set_cookie(
        key=REFRESH_TOKEN_COOKIE,
        value=refresh_token,
        max_age=REFRESH_TOKEN_MAX_AGE,
        httponly=True,
        secure=True,
        samesite="lax",
        path="/api/v1/auth",
    )


@router.post(
    "/register", 
    response_model=AuthResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(validate_auth_origin)],
)
def register(
    user_data: RegisterRequest,
    response: Response,
    db: Session = Depends(get_db),
):
    try:
        auth_response, refresh_token = register_user(db, user_data)

        set_refresh_token_cookie(response, refresh_token)

        return auth_response

    except EmailAlreadyRegisteredError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        )

    except UsernameAlreadyRegisteredError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        )

    except RegistrationConflictError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        )


@router.post(
    "/login", 
    response_model=AuthResponse,
    dependencies=[Depends(validate_auth_origin)],
)
def login(
    login_data: LoginRequest,
    response: Response,
    db: Session = Depends(get_db),
):
    try:
        auth_response, refresh_token = login_user(db, login_data)

        set_refresh_token_cookie(response, refresh_token)

        return auth_response

    except InvalidCredentialsError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(exc),
            headers={"WWW-Authenticate": "Bearer"},
        )



@router.get("/google/login", name="google_login")
async def google_login(request: Request):
    redirect_uri = request.url_for("google_callback")

    return await oauth.google.authorize_redirect(
        request,
        redirect_uri,
    )


@router.get("/google/callback", name="google_callback")
async def google_callback(
    request: Request,
    db: Session = Depends(get_db),
):

    frontend_origin = settings.frontend_url.rstrip("/")

    try:
        #1. Authenticate with Google and validate identity.
        google_data = await get_google_user_info(request)

        #2. Authenticate or create the Sharekaro user.
        auth_response, refresh_token = google_authenticate_user(db, google_data)

        #3. Prepare authentication data for the frontend.
        payload = {
            "success": True,
            "access_token": auth_response.access_token,
            "token_type": auth_response.token_type,
            "csrf_token": auth_response.csrf_token,
            "user": auth_response.user.model_dump(mode="json"),
        }

        payload_json = json.dumps(payload).replace("<", "\\u003c")

        html = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <title> Google Authentication</title>
        </head>
        <body>
            <script>
                const payload = {payload_json};
                
                if(window.opener){{
                    window.opener.postMessage(
                        payload,
                        {json.dumps(frontend_origin)}
                    );
                    window.close();
                }}
            </script>
        </body>
        </html>
        """

        response = HTMLResponse(content=html)


        #4. Set the refresh token as an HttpOnly cookie.
        set_refresh_token_cookie(response, refresh_token)

        return response

    except GoogleAccountLinkRequiredError:
        payload = {
            "success": False,
            "error": "An account with this email already exists. Please use your existing login method."
        }

    except Exception:
        logger.exception("Google authentication failed")

        payload = {
            "success": False,
            "error": "Google authentication failed. Please try again."
        }

        payload_json = json.dumps(payload).replace("<", "\\u003c")

        return HTMLResponse(
            content=f"""
            <script>
                if (window.opener) {{
                    window.opener.postMessage(
                        {payload_json},
                        {json.dumps(frontend_origin)}
                    );
                    window.close();
                }}
            </script>
            """,
            status_code=200,
        )



@router.post("/refresh", response_model=TokenResponse)
def refresh(
    response: Response,
    refresh_token: str | None = Cookie(default=None),
    csrf_token: str | None = Header(default=None, alias="X-CSRF-Token"),
    db: Session = Depends(get_db),
):

    try:
        token_response, new_refresh_token = refresh_access_session(db, refresh_token, csrf_token)

        set_refresh_token_cookie(response, new_refresh_token)

        return token_response

    except InvalidCSRFTokenError:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid CSRF token.",
        )

    except InvalidRefreshTokenError:
        response.delete_cookie(
            key=REFRESH_TOKEN_COOKIE,
            path="/api/v1/auth",
            httponly=True,
            secure=True,
            samesite="lax",
        )

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh session.",
        )


@router.get("/me", response_model=UserResponse)
def read_me(
    current_user: User = Depends(get_current_active_user),
):
    return current_user


@router.post("/logout", status_code=status.HTTP_200_OK)
def logout(
    response: Response,
    refresh_token: str | None = Cookie(default=None),
    csrf_token: str | None = Header(
        default=None,
        alias="X-CSRF-Token",
    ),
    db: Session = Depends(get_db),
):

    try:
        logout_user(db, refresh_token, csrf_token)

    except InvalidCSRFTokenError:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid CSRF token.",
        )

    except SQLAlchemyError:
        logger.exception("Database error during logout")

        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Unable to complete logout. Please try again.",
        )


    response.delete_cookie(
        key=REFRESH_TOKEN_COOKIE,
        path="/api/v1/auth",
        httponly=True,
        secure=True,
        samesite="lax",
    )

    return {"message": "Logged out successfully."}