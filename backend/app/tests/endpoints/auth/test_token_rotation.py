from app.models.user_session import UserSession
from app.core.security import hash_refresh_token


LOGIN_URL = "/api/v1/auth/login"
REFRESH_URL = "/api/v1/auth/refresh"


def test_refresh_rotates_refresh_token(client, db_session, test_user):
    login_response = client.post(
        LOGIN_URL,
        json={
            "identifier": test_user.email,
            "password": "TestPassword123",
        },
    )

    assert login_response.status_code == 200

    old_refresh_token = client.cookies.get("refresh_token")
    old_access_token = login_response.json()["access_token"]

    assert old_refresh_token is not None

    refresh_response = client.post(REFRESH_URL)

    assert refresh_response.status_code == 200

    new_refresh_token = client.cookies.get("refresh_token")
    new_access_token = refresh_response.json()["access_token"]

    assert new_refresh_token is not None
    assert new_refresh_token != old_refresh_token
    assert new_access_token != old_access_token

    session = (
        db_session.query(UserSession)
        .filter(UserSession.user_id == test_user.id)
        .first()
    )

    assert session.refresh_token_hash == hash_refresh_token(
        new_refresh_token
    )


def test_old_refresh_token_cannot_be_reused(client, test_user):
    client.post(
        LOGIN_URL,
        json={
            "identifier": test_user.email,
            "password": "TestPassword123",
        },
    )

    old_refresh_token = client.cookies.get("refesh_token")

    client.post(REFRESH_URL)

    # Replace the new cookie with the previous refresh token.
    client.cookies.clear()
    client.cookies.set(
        "refresh_token",
        old_refresh_token,
        path="/api/v1/auth",
    ) 

    response = client.post(REFRESH_URL)

    assert response.status_code == 401


def test_new_refresh_token_remains_usable(client, test_user):
    client.post(
        LOGIN_URL,
        json={
            "identifier": test_user.email,
            "password": "TestPassword123",
        },
    )

    client.post(REFRESH_URL)

    new_refresh_token = client.cookies.get("refresh_token")
    assert new_refresh_token is not None

    response = client.post(REFRESH_URL)

    assert response.status_code == 200
    assert response.json()["access_token"] is not None


