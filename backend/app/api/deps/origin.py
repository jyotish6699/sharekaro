from fastapi import HTTPException, Request, status

from app.config import settings


def validate_auth_origin(request: Request) -> None:

    origin = request.headers.get("origin")

    if not origin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Missing request origin.",
        )

    if origin not in settings.auth_trusted_origins:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Untrusted request origin.",
        )
