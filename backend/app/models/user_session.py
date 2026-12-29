from datetime import datetime

from sqlalchemy import Column, DateTime, ForeignKey, String
from sqlalchemy.orm import relationship

from app.models.base import BaseModel


class UserSession(BaseModel):
    __tablename__ = "user_sessions"

    # User associated with this session
    user_id = Column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # SHA-256 hash of the current refresh token
    refresh_token_hash = Column(
        String(64),
        nullable=False,
        unique=True
    )

    csrf_token_hash = Column(String(64), nullable=False)

    expires_at = Column(
        DateTime(timezone=True),
        nullable=False,
        index=True
    )

    # Last successful refresh timestamp
    last_used_at = Column(
        DateTime(timezone=True),
        nullable=True,
    )

    # Session revocation timestamp
    revoked_at = Column(
        datetime(timezone=True),
        nullable=True,
    )

    # Optional browser/device information
    device_info = Column(
        String(255),
        nullable=True
    )

    # Relationship with User
    user = relationship(
        "User",
        back_populates="sessions",
    )
