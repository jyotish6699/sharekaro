
from app.models.user_session import UserSession


LOGIN_URL = "/api/v1/auth/login"
REFRESH_URL = "/api/v1/auth/refresh"


def test_inactive_user_cannot_refresh_session(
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

    test_user.is_active = False
    db_session.commit()

    response = client.post(REFRESH_URL)

    assert response.status_code == 401

    db_session.refresh(session)

    assert session.revoked_at is not None

