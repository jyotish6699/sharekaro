
from sqlalchemy import (
    Column,
    String,
    Text,
    Integer,
    ForeignKey,
    Numeric,
    CheckConstraint,
)
from sqlalchemy.orm import relationship

from app.models.base import BaseModel


class Listing(BaseModel):
    __tablename__ = "listings"

    # Listing information
    title = Column(
        String(255),
        nullable=False
    )

    description = Column(
        Text,
        nullable=False
    )

    category_id = Column(
        Integer,
        ForeignKey("categories.id"),
        nullable=False
    )

    owner_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    # Listing purpose
    listing_type = Column(
        String(20),
        nullable=False
    )  # borrow, claim

    # Pricing configuration
    pricing_type = Column(
        String(20),
        nullable=False
    )  # free, paid

    price = Column(
        Numeric(10, 2),
        default=0.00,
        nullable=False
    )

    pricing_unit = Column(
        String(20),
        nullable=True
    )  # day, week, month, fixed

    security_deposit = Column(
        Numeric(10, 2),
        default=0.00,
        nullable=False
    )

    # Item condition
    condition = Column(
        String(50),
        default="good",
        nullable=False
    )

    # Listing location
    country = Column(
        String(100),
        nullable=True
    )

    state = Column(
        String(100),
        nullable=True
    )

    locality = Column(
        String(150),
        nullable=True
    )

    pickup_address = Column(
        Text,
        nullable=True
    )

    # Listing lifecycle
    status = Column(
        String(20),
        default="available",
        nullable=False
    )  # available, borrowed, claimed, unavailable, archived

    # Database-level validation
    __table_args__ = (
        CheckConstraint(
            "listing_type IN ('borrow', 'claim')",
            name="ck_listings_listing_type"
        ),

        CheckConstraint(
            "pricing_type IN ('free', 'paid')",
            name="ck_listings_pricing_type"
        ),

        CheckConstraint(
            "price >= 0",
            name="ck_listings_price_non_negative"
        ),

        CheckConstraint(
            "security_deposit >= 0",
            name="ck_listings_deposit_non_negative"
        ),

        CheckConstraint(
            """
            (pricing_type = 'free' AND price = 0)
            OR
            (pricing_type = 'paid' AND price > 0)
            """,
            name="ck_listings_price_matches_pricing_type"
        ),

        CheckConstraint(
            """
            (
                listing_type = 'borrow'
                AND (
                    (pricing_type = 'free' AND pricing_unit IS NULL)
                    OR
                    (
                        pricing_type = 'paid'
                        AND pricing_unit IN ('day', 'week', 'month')
                    )
                )
            )
            OR
            (
                listing_type = 'claim'
                AND pricing_unit = 'fixed'
                AND security_deposit = 0
            )
            """,
            name="ck_listings_pricing_configuration"
        ),

        CheckConstraint(
            """
            status IN (
                'available',
                'borrowed',
                'claimed',
                'unavailable',
                'archived'
            )
            """,
            name="ck_listings_status"
        ),
    )

    # Relationships
    category = relationship(
        "Category",
        back_populates="listings"
    )

    owner = relationship(
        "User",
        back_populates="listings"
    )

    images = relationship(
        "ListingImage",
        back_populates="listing",
        cascade="all, delete-orphan"
    )

    transactions = relationship(
        "Transaction",
        back_populates="listing"
    )
