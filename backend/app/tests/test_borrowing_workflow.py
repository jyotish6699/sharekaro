from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.api.deps.deps import get_db
from app.core.security import create_access_token, get_password_hash
from app.database import Base
from app.main import app
from app.models import Category, User


@pytest.fixture
def workflow_client():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSession = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)

    def override_get_db():
        db = TestingSession()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestingSession() as db:
        owner = User(email="owner@example.test", password_hash="unused", full_name="Owner Student", is_verified=False)
        borrower = User(email="borrower@example.test", password_hash="unused", full_name="Borrower Student", is_verified=False)
        admin = User(
            email="admin@sharekaro.local",
            password_hash=get_password_hash("admin123"),
            full_name="Platform Administrator",
            role="admin",
        )
        category = Category(name="Books", slug="books")
        db.add_all([owner, borrower, admin, category])
        db.commit()
        owner_id, borrower_id, admin_id, category_id = (
            owner.id,
            borrower.id,
            admin.id,
            category.id,
        )

    tokens = {
        "owner": create_access_token({"sub": str(owner_id)}),
        "borrower": create_access_token({"sub": str(borrower_id)}),
        "admin": create_access_token({"sub": str(admin_id)}),
    }
    try:
        with TestClient(app) as client:
            yield client, tokens, category_id, owner_id
    finally:
        app.dependency_overrides.pop(get_db, None)
        Base.metadata.drop_all(bind=engine)
        engine.dispose()


def test_two_students_can_upload_and_complete_borrowing_workflow(workflow_client):
    client, tokens, category_id, owner_id = workflow_client
    owner_headers = {"Authorization": f"Bearer {tokens['owner']}"}
    borrower_headers = {"Authorization": f"Bearer {tokens['borrower']}"}
    image_path = None

    try:
        image_bytes = b"\x89PNG\r\n\x1a\nvalid-test-png"
        response = client.post(
            "/api/listings/",
            headers=owner_headers,
            data={
                "title": "Scientific calculator",
                "description": "A calculator available to borrow",
                "category_id": category_id,
                "price": "25",
                "security_deposit": "100",
            },
            files={"files": ("calculator.png", image_bytes, "image/png")},
        )
        assert response.status_code == 201, response.text
        listing = response.json()
        edit = client.put(
            f"/api/listings/{listing['id']}",
            headers=owner_headers,
            json={"description": "Updated details for borrowing."},
        )
        assert edit.status_code == 200, edit.text
        assert edit.json()["description"] == "Updated details for borrowing."
        image_url = listing["images"][0]["image_url"]
        image_path = Path("uploads") / Path(image_url).name
        assert image_path.read_bytes() == image_bytes
        assert client.get(image_url).content == image_bytes

        public_detail = client.get(f"/api/listings/{listing['id']}")
        assert public_detail.status_code == 200
        public_listings = client.get("/api/listings/")
        assert public_listings.status_code == 200
        assert any(item["id"] == listing["id"] for item in public_listings.json())

        conversation = client.post(
            "/api/messages/conversations",
            headers=borrower_headers,
            params={"participant2_id": owner_id},
        )
        assert conversation.status_code == 200, conversation.text
        message = client.post(
            f"/api/messages/conversations/{conversation.json()['id']}/messages",
            headers=borrower_headers,
            json={"content": "Can I borrow this item?"},
        )
        assert message.status_code == 200, message.text

        request = client.post(
            "/api/transactions/",
            headers=borrower_headers,
            json={
                "listing_id": listing["id"],
                "start_date": "2035-01-02T10:00:00Z",
                "end_date": "2035-01-05T18:00:00Z",
            },
        )
        assert request.status_code == 201, request.text
        transaction = request.json()
        assert transaction["agreed_price"] == 25
        assert transaction["security_deposit"] == 100
        assert transaction["listing_title"] == "Scientific calculator"
        assert transaction["owner_name"] == "Owner Student"
        assert transaction["end_date"].startswith("2035-01-05T18:00:00")
        transaction_url = f"/api/transactions/{transaction['id']}"

        forbidden_accept = client.put(transaction_url, headers=borrower_headers, json={"status": "agreed"})
        assert forbidden_accept.status_code == 403

        for token, status in (
            (tokens["owner"], "agreed"),
            (tokens["owner"], "handed_over"),
            (tokens["borrower"], "received"),
            (tokens["borrower"], "returned"),
            (tokens["owner"], "completed"),
        ):
            step = client.put(
                transaction_url,
                headers={"Authorization": f"Bearer {token}"},
                json={"status": status},
            )
            assert step.status_code == 200, step.text
            assert step.json()["status"] == status

        availability = client.get(f"/api/listings/{listing['id']}")
        assert availability.status_code == 200
        assert availability.json()["is_available"] is True

        removal = client.delete(f"/api/listings/{listing['id']}", headers=owner_headers)
        assert removal.status_code == 200, removal.text
        removed_listing = client.get(f"/api/listings/{listing['id']}")
        assert removed_listing.status_code == 404
        assert client.get(transaction_url, headers=borrower_headers).json()["status"] == "completed"
        assert all(item["id"] != listing["id"] for item in client.get("/api/listings/").json())
    finally:
        if image_path:
            image_path.unlink(missing_ok=True)


def test_listing_upload_rejects_mismatched_image_content(workflow_client):
    client, tokens, category_id, _ = workflow_client
    response = client.post(
        "/api/listings/",
        headers={"Authorization": f"Bearer {tokens['owner']}"},
        data={"title": "Not an image", "description": "Invalid upload", "category_id": category_id},
        files={"files": ("fake.png", b"not a png", "image/png")},
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "The uploaded file is not a valid supported image"


def test_seeded_local_admin_address_can_log_in(workflow_client):
    client, _, _, _ = workflow_client
    response = client.post(
        "/api/auth/login",
        json={"email": "admin@sharekaro.local", "password": "admin123"},
    )

    assert response.status_code == 200
    assert response.json()["token_type"] == "bearer"
    profile = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {response.json()['access_token']}"},
    )
    assert profile.status_code == 200
    assert profile.json()["email"] == "admin@sharekaro.local"


def test_new_account_can_publish_without_student_verification(workflow_client):
    client, _, category_id, _ = workflow_client
    registration = client.post(
        "/api/auth/register",
        json={
            "email": "new.student@example.com",
            "password": "password123",
            "full_name": "New Student",
        },
    )
    assert registration.status_code == 200, registration.text
    assert "is_verified" not in registration.json()

    login = client.post(
        "/api/auth/login",
        json={"email": "new.student@example.com", "password": "password123"},
    )
    assert login.status_code == 200, login.text
    headers = {"Authorization": f"Bearer {login.json()['access_token']}"}

    listing = client.post(
        "/api/listings/",
        headers=headers,
        data={
            "title": "Shared textbook",
            "description": "Available to borrow.",
            "category_id": category_id,
        },
    )
    assert listing.status_code == 201, listing.text
    public_items = client.get("/api/listings/")
    assert public_items.status_code == 200
    assert any(item["id"] == listing.json()["id"] for item in public_items.json())

    wanted_request = client.post(
        "/api/wanted-requests/",
        headers=headers,
        json={
            "title": "Need a lab coat",
            "description": "Looking to borrow a lab coat for one day.",
            "category_id": category_id,
            "required_duration": "1 day",
        },
    )
    assert wanted_request.status_code == 201, wanted_request.text
    public_requests = client.get("/api/wanted-requests/")
    assert public_requests.status_code == 200
    assert any(item["id"] == wanted_request.json()["id"] for item in public_requests.json())


def test_students_can_start_conversation_and_send_message(workflow_client):
    client, tokens, _, owner_id = workflow_client
    borrower_headers = {"Authorization": f"Bearer {tokens['borrower']}"}
    borrower = client.get("/api/auth/me", headers=borrower_headers).json()

    self_conversation = client.post(
        "/api/messages/conversations",
        headers=borrower_headers,
        params={"participant2_id": borrower["id"]},
    )
    assert self_conversation.status_code == 400

    conversation = client.post(
        "/api/messages/conversations",
        headers=borrower_headers,
        params={"participant2_id": owner_id},
    )
    assert conversation.status_code == 200
    conversation_id = conversation.json()["id"]

    sent = client.post(
        f"/api/messages/conversations/{conversation_id}/messages",
        headers=borrower_headers,
        json={"content": "Can I borrow this item?"},
    )
    assert sent.status_code == 200, sent.text
    assert sent.json()["content"] == "Can I borrow this item?"


def test_verification_api_is_not_registered(workflow_client):
    client, tokens, _, _ = workflow_client
    response = client.get(
        "/api/verification/me",
        headers={"Authorization": f"Bearer {tokens['borrower']}"},
    )

    assert response.status_code == 404
