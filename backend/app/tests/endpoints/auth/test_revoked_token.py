
from datetime import datetime, timezone

from app.models.user_session import UserSession


LOGIN_URL = "/api/v1/auth/login"
REFRESH_URL = "/api/v1/auth/refresh"


def test_revoked_refresh_token_is_rejected(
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

    assert session is not None

    session.revoked_at = datetime.now(timezone.utc)
    db_session.commit()

    response = client.post(REFRESH_URL)

    assert response.status_code == 401
