
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Numeric,
    DateTime,
    ForeignKey,
    CheckConstraint,
)
from sqlalchemy.orm import relationship

from app.models.base import BaseModel


class WantedRequest(BaseModel):
    __tablename__ = "wanted_requests"

    requester_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
    )

    category_id = Column(
        Integer,
        ForeignKey("categories.id"),
        nullable=False,
    )

    title = Column(
        String(255),
        nullable=False,
    )

    description = Column(
        Text,
        nullable=True,
    )

    request_type = Column(
        String(20),
        nullable=False,
    )

    pricing_preference = Column(
        String(20),
        nullable=False,
    )

    max_price = Column(
        Numeric(10, 2),
        nullable=True,
    )

    pricing_unit = Column(
        String(20),
        nullable=True,
    )

    country = Column(String(100), nullable=True)
    state = Column(String(100), nullable=True)
    locality = Column(String(150), nullable=True)

    status = Column(
        String(20),
        default="open",
        nullable=False,
    )

    expires_at = Column(
        DateTime(timezone=True),
        nullable=True,
    )

    __table_args__ = (
        CheckConstraint(
            "request_type IN ('borrow', 'claim')",
            name="ck_wanted_requests_type",
        ),
        CheckConstraint(
            "pricing_preference IN ('free', 'paid', 'either')",
            name="ck_wanted_requests_pricing",
        ),
        CheckConstraint(
            "max_price IS NULL OR max_price >= 0",
            name="ck_wanted_requests_max_price",
        ),
        CheckConstraint(
            """
            (
                request_type = 'borrow'
                AND (
                    pricing_unit IS NULL
                    OR pricing_unit IN ('day', 'week', 'month')
                )
            )
            OR
            (
                request_type = 'claim'
                AND (
                    pricing_unit IS NULL
                    OR pricing_unit = 'fixed'
                )
            )
            """,
            name="ck_wanted_requests_pricing_unit",
        ),
        CheckConstraint(
            "status IN ('open', 'fulfilled', 'closed', 'expired')",
            name="ck_wanted_requests_status",
        ),
    )

    # Relationships
    requester = relationship(
        "User",
        back_populates="wanted_requests",
    )

    category = relationship(
        "Category",
        back_populates="wanted_requests",
    )
