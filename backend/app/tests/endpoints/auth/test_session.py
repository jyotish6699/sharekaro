from datetime import datetime, timedelta, timezone

from app.models.user_session import UserSession
from app.core.security import hash_refresh_token


LOGIN_URL = "/api/v1/auth/login"
REFRESH_URL = "/api/v1/auth/refresh"


def test_login_creates_refresh_session(client, db_session, test_user):
    response = client.post(
        LOGIN_URL,
        json={
            "identifier": test_user.email,
            "password": "TestPassword123",
        },
    )

    assert response.status_code == 200

    refresh_token = client.cookie.get("refresh_token")

    assert refresh_token is not None
    assert response.json()["access_token"]

    session = (
        db_session.query(UserSession)
        .filter(UserSession.user_id == test_user.id)
        .first()
    )

    assert session is not None
    assert session.refresh_token_hash ==hash_refresh_token(refresh_token)
    assert session.refresh_token_hash != refresh_token
    assert session.revoked_at is None
    assert session.expires_at > datetime.now(timezone.utc)

def test_refresh_without_cookie_returns_401(client):
    response = client.post(REFRESH_URL)

    assert response.status_code == 401


def test_expired_session_cannot_be_refreshed(
    client,
    db_session,
    test_user,
):
    client.post(
        LOGIN_URL,
        json={
            "identifier": test_user.email,
            "password": "TestPassword123",
        },
    )

    session = (
        db_session.query(UserSession)
        .filter(UserSession.user_id == test_user.id)
        .first()
    )

    session.expires_at = (
        datetime.now(timezone.utc) - timedelta(seconds=1)
    )

    db_session.commit()
    response = client.post(REFRESH_URL)

    assert response.status_code == 401
