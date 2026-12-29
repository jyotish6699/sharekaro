from app.core.security import decode_access_token

LOGIN_URL = "/api/v1/auth/login"
ME_URL = "/api/v1/auth/me"


def test_login_returns_valid_access_token(client, test_user):
    response = client.post(
        LOGIN_URL,
        json={
            "identifier": test_user.email,
            "password": "TestPassword123",
        },
    )

    assert response.status_code == 200

    access_token = response.json()["access_token"]

    assert access_token is not None

    payload = decode_access_token(access_token)

    assert payload is not None
    assert payload["sub"] == str(test_user.id)


def test_access_token_authenticates_user(client, test_user):
    login_response = client.post(
        LOGIN_URL,
        json={
            "identifier": test_user.email,
            "password": "TestPassword123",
        },
    )

    access_token = login_response.json()["access_token"]

    response = client.get(
        ME_URL,
        headers={
            "Authorization": f"Bearer {access_token}",
        },
    )

    assert response.status_code == 200
    assert response.json()["id"] == test_user.id
    assert response.json()["email"] == test_user.email


def test_invalid_access_token_is_rejected(client):
    response = client.get(
        ME_URL,
        headers={
            "Authorization": "Bearer invalid.access.token",
        },
    )

    assert response.status_code == 401
