
from sqlalchemy import (
    Column,
    String,
    Boolean,
    Text,
    Index,
    func,
)
from sqlalchemy.orm import relationship

from app.models.base import BaseModel


class User(BaseModel):
    __tablename__ = "users"

    # Identity
    email = Column(String(255), nullable=False)
    username = Column(String(50), nullable=False)
    display_name = Column(String(100), nullable=False)

    # Authentication
    password_hash = Column(String(255), nullable=True)
    google_sub = Column(String(255), nullable=True, unique=True)

    # Account status
    is_active = Column(Boolean, default=True, nullable=False)
    is_email_verified = Column(Boolean, default=False, nullable=False)
    role = Column(String(20), default="user", nullable=False)

    # Profile
    country = Column(String(100), nullable=True)
    state = Column(String(100), nullable=True)
    locality = Column(String(150), nullable=True)
    bio = Column(Text, nullable=True)
    profile_photo = Column(String(500), nullable=True)

    # Case-insensitive uniqueness
    __table_args__ = (
        Index(
            "ix_users_email_lower",
            func.lower(email),
            unique=True,
        ),
        Index(
            "ix_users_username_lower",
            func.lower(username),
            unique=True,
        ),
    )

    # Marketplace relationships
    listings = relationship(
        "Listing",
        back_populates="owner",
    )

    wanted_requests = relationship(
        "WantedRequest",
        back_populates="requester",
    )

    # Transactions
    transactions_as_requester = relationship(
        "Transaction",
        foreign_keys="Transaction.requester_id",
        back_populates="requester",
    )

    transactions_as_owner = relationship(
        "Transaction",
        foreign_keys="Transaction.owner_id",
        back_populates="owner",
    )

    # Messaging
    messages = relationship(
        "Message",
        back_populates="sender",
    )

    # Notifications
    notifications = relationship(
        "Notification",
        back_populates="user",
        cascade="all, delete-orphan",
    )

    # Reviews
    reviews_given = relationship(
        "Review",
        foreign_keys="Review.reviewer_id",
        back_populates="reviewer",
    )

    reviews_received = relationship(
        "Review",
        foreign_keys="Review.reviewee_id",
        back_populates="reviewee",
    )

    # Reports
    reports = relationship(
        "Report",
        foreign_keys="Report.reporter_id",
        back_populates="reporter",
    )

    reported_reports = relationship(
        "Report",
        foreign_keys="Report.reported_user_id",
        back_populates="reported_user",
    )

    # Authentication sessions
    sessions = relationship(
        "UserSession",
        back_populates="user",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )