from authlib.integrations.starlette_client import OAuth
from fastapi import Request


from app.config import settings

oauth = OAuth()

oauth.register(
    name="google",
    client_id=settings.google_client_id,
    client_secret=settings.google_client_secret,
    server_metadata_url="https://accounts.google.com/.well-known/openid-configuration",
    client_kwargs={
        "scope": "openid email profile",
    },
)


async def get_google_user_info(request: Request) -> dict:
    token = await oauth.google.authorize_access_token(request)

    userinfo = token.get("userinfo")

    if not userinfo:
        raise ValueError(
            "Google identity information is missing."
        )

    google_sub = userinfo.get("sub")
    email = userinfo.get("email")
    email_verified = userinfo.get("email_verified")

    if not google_sub or not email_verified is not True:
        raise ValueError("Google account verification failed.")


    return {
        "google_sub": google_sub,
        "email": email.lower(),
        "display_name": userinfo.get("name") or email.split("@")[0],
        "profile_photo": userinfo.get("picture"),
    }