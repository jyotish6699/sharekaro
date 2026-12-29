import re
import secrets
from sqlalchemy import func, or_
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from datetime import datetime, timedelta, timezone

from app.schemas.auth import LoginRequest
from app.schemas.auth_response import AuthResponse
from app.models.user import User
from app.schemas.auth import RegisterRequest
from app.models.user_session import UserSession
from app.schemas.token import TokenResponse

from app.core.security import (
    get_password_hash,
    verify_password,
    create_access_token,
    create_refresh_token,
    hash_refresh_token,
    create_csrf_token,
    hash_csrf_token,
)


class EmailAlreadyRegisteredError(Exception):
    pass


class UsernameAlreadyRegisteredError(Exception):
    pass


class RegistrationConflictError(Exception):
    pass


class InvalidCredentialsError(Exception):
    pass


class InvalidRefreshTokenError(Exception):
    pass


class InvalidCSRFTokenError(Exception):
    pass


class GoogleAccountLinkRequiredError(Exception):
    pass


def register_user(db: Session, user_data: RegisterRequest) -> tuple[AuthResponse, str]:

    email = str(user_data.email).lower()
    username = str(user_data.username).lower()

    existing_email = (
        db.query(User)
        .filter(func.lower(User.email) == email)
        .first()
    )

    if existing_email:
        raise EmailAlreadyRegisteredError(
            "This email is already registered."
        )

    existing_username = (
        db.query(User)
        .filter(func.lower(User.username) == username)
        .first()
    )

    if existing_username:
        raise UsernameAlreadyRegisteredError(
            "This username is already taken."
        )

    hashed_password = get_password_hash(user_data.password)

    db_user = User(
        email=email,
        username=username,
        display_name=user_data.display_name,
        password_hash=hashed_password,
        role="user",
        is_active=True,
        is_email_verified=False,
    )

    try:
        db.add(db_user)
        db.flush()

        refresh_token, csrf_token = create_refresh_session(db, db_user)

        db.commit()
        db.refresh(db_user)

    except IntegrityError as exc:
        db.rollback()
        raise RegistrationConflictError(
            "Email or username already registered."
        ) from exc

    access_token = create_access_token(
        data={"sub": str(db_user.id)}
    )

    return AuthResponse(
        access_token=access_token,
        token_type="bearer",
        csrf_token=csrf_token,
        user=db_user
    ), refresh_token


def login_user(db: Session, login_data: LoginRequest) -> tuple[AuthResponse, str]:

    identifier = login_data.identifier.strip().lower()

    user = (
        db.query(User)
        .filter(
            or_(
                func.lower(User.email) == identifier,
                func.lower(User.username) == identifier,
            )
        )
        .first()
    )

    if not user or not user.is_active:
        raise InvalidCredentialsError(
            "Invalid username/email or password."
        )

    if not user.password_hash or not verify_password(
        login_data.password,
        user.password_hash,
    ):
        raise InvalidCredentialsError(
            "Invalid username/email or password."
        )

    access_token = create_access_token(
        data={"sub": str(user.id)}
    )

    refresh_token, csrf_token = create_refresh_session(db, user)

    try:
        db.commit()
        db.refresh(user)
    except Exception:
        db.rollback()
        raise
    
    auth_response = AuthResponse(
        access_token=access_token,
        token_type="bearer",
        csrf_token=csrf_token,
        user=user,
    )

    return auth_response, refresh_token


def google_authenticate_user(
    db: Session,
    google_data: dict,
) -> tuple[AuthResponse, str]:

    google_sub = google_data["google_sub"]
    email = google_data["email"].lower()
    display_name = google_data["display_name"]
    profile_photo = google_data.get("profile_photo")

    try:
        # 1. Find an existing Google account.
        user = (
            db.query(User)
            .filter(User.google_sub == google_sub)
            .first()
        )

        # 2. If Google account doesn't exist, check email.
        if not user:
            existing_email = (
                db.query(User)
                .filter(func.lower(User.email) == email)
                .first()
            )

            if existing_email:
                raise GoogleAccountLinkRequiredError(
                    "An account with this email already exists."
                    "Please log in using your existing account."
                )

            #3. Generate a unique username.
            username_base = re.sub(
                r"[^a-z0-9_]",
                "_",
                email.split("@")[0].lower(),
            ).strip("_")[:40] or "user"

            username = username_base

            while(
                db.query(User.id)
                .filter(func.lower(User.username) == username)
                .first()
            ):

                username = f"{username_base[:40]}_{secrets.token_hex(3)}"

                # 4. Create a new Google user.
                user = User(
                    email=email,
                    username=username,
                    display_name=display_name,
                    password_hash=None,
                    google_sub=google_sub,
                    profile_photo=profile_photo,
                    role="user",
                    is_active=True,
                    is_email_verified=True,
                )

                db.app(user)
                db.flush()

        elif not user.is_active:
            raise InvalidCredentialsError(
                "This account is inactive."
            )

        # 5. Create sharekaro authentication session.
        refresh_token, csrf_token = create_refresh_session(db, user)

        access_token = create_access_token(
            data={"sub": str(user.id)}
        )

        db.commit()
        db.refresh(user)

        return AuthResponse(
            access_token=access_token,
            token_type="bearer",
            csrf_token=csrf_token,
            user=user,
        ), refresh_token

    except (
        GoogleAccountLinkRequiredError,
        InvalidCredentialsError,
    ):
        db.rollback()
        raise

    except IntegrityError as exc:
        db.rollback()
        raise RegistrationConflictError(
            "Unable to create the Google account. Please try again."
        ) from exc

    except Exception:
        db.rollback()
        raise




REFRESH_TOKEN_EXPIRE_DAYS = 30


def create_refresh_session(db: Session, user: User) -> tuple[str, str]:

    refresh_token = create_refresh_token()
    csrf_token = create_csrf_token()

    expires_at = (
        datetime.now(timezone.utc)
        + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    )

    db_session = UserSession(
        user_id=user.id,
        refresh_token_hash=hash_refresh_token(refresh_token),
        csrf_token_hash=hash_csrf_token(csrf_token),
        expires_at=expires_at,
    )

    db.add(db_session)

    return refresh_token, csrf_token



def refresh_access_session(
    db: Session,
    refresh_token: str,
    csrf_token: str | None,
) -> tuple[TokenResponse, str]:

    if not refresh_token:
        raise InvalidRefreshTokenError(
            "Invalid or expired refresh session."
        )

    now = datetime.now(timezone.utc)
    token_hash = hash_refresh_token(refresh_token)

    try:
        # Find and lock the matching session.
        session_record = (
            db.query(UserSession)
            .filter(
                UserSession.refresh_token_hash == token_hash
            )
            .with_for_update()
            .first()
        )

        if(
            not session_record
            or session_record.revoked_at is not None
            or session_record.expires_at <= now
        ):
            raise InvalidRefreshTokenError(
                "Invalid or expired refresh session."
            )

        # Find the user associated with this session.
        user = (
            db.query(User)
            .filter(User.id == session_record.user_id)
            .first()
        )

        if not user or not user.is_active:
            session_record.revoked_at = now
            db.commit()

            raise InvalidRefreshTokenError(
                "Invalid or expired refresh session."
            )

        if not csrf_token:
            raise InvalidCSRFTokenError(
                "Invalid or expired refresh session."
            )

        if session_record.csrf_token_hash != hash_csrf_token(csrf_token):
            raise InvalidCSRFTokenError(
                "Invalid or expired refresh session."
            )

        # Generate a new access token.
        access_token = create_access_token(
            data={"sub": str(user.id)}
        )

        # Generate a new refresh token.
        new_refresh_token = create_refresh_token()
        new_csrf_token = create_csrf_token()

        # Replace the old token hash with the new one.
        session_record.refresh_token_hash = hash_refresh_token(
            new_refresh_token
        )

        session_record.csrf_token_hash = hash_csrf_token(new_csrf_token)

        # Record the successful refresh time.
        session_record.last_used_at = now

        # Successful rotation
        db.commit()

        token_response = TokenResponse(
            access_token=access_token,
            token_type="bearer",
            csrf_token=new_csrf_token,
        )

        return token_response, new_refresh_token

    except (InvalidRefreshTokenError, InvalidCSRFTokenError):
        raise


    except Exception:
        db.rollback()
        raise


def logout_user(
    db: Session,
    refresh_token: str | None,
    csrf_token: str | None,
) -> None:

    if not refresh_token:
        return

    token_hash = hash_refresh_token(refresh_token)
    now = datetime.now(timezone.utc)

    try:
        session_record = (
            db.query(UserSession)
            .filter(
                UserSession.refresh_token_hash == token_hash
            )
            .with_for_update()
            .first()
        )

        if not session_record:
            return

        if session_record.revoked_at is not None:
            return

        if not csrf_token:
            raise InvalidCSRFTokenError("Invalid CSRF token.")

        if session_record.csrf_token_hash != hash_csrf_token(csrf_token):
            raise InvalidCSRFTokenError("Invalid CSRF token.")

        session_record.revoked_at = now

        db.commit()

    except Exception:
        db.rollback()
        raise
