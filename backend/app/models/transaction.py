
from sqlalchemy import (
    Column,
    String,
    Integer,
    ForeignKey,
    DateTime,
    Numeric,
    CheckConstraint,
)
from sqlalchemy.orm import relationship

from app.models.base import BaseModel


class Transaction(BaseModel):
    __tablename__ = "transactions"

    # Participants and listing
    listing_id = Column(
        Integer,
        ForeignKey("listings.id"),
        nullable=False
    )

    requester_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    owner_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    # Snapshot of original listing terms
    listing_type = Column(
        String(20),
        nullable=False
    )  # borrow, claim

    pricing_type = Column(
        String(20),
        nullable=False
    )  # free, paid

    agreed_price = Column(
        Numeric(10, 2),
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

    # Agreed rental period (used for borrowing)
    rental_start_at = Column(
        DateTime(timezone=True),
        nullable=True
    )

    rental_end_at = Column(
        DateTime(timezone=True),
        nullable=True
    )

    # Transaction lifecycle
    status = Column(
        String(30),
        default="requested",
        nullable=False
    )

    accepted_at = Column(
        DateTime(timezone=True),
        nullable=True
    )

    # Handover and receipt confirmations
    handover_confirmed_at = Column(
        DateTime(timezone=True),
        nullable=True
    )

    receipt_confirmed_at = Column(
        DateTime(timezone=True),
        nullable=True
    )

    # Return confirmations (borrowing only)
    return_initiated_at = Column(
        DateTime(timezone=True),
        nullable=True
    )

    return_confirmed_at = Column(
        DateTime(timezone=True),
        nullable=True
    )

    # Final completion
    completed_at = Column(
        DateTime(timezone=True),
        nullable=True
    )

    # Database constraints
    __table_args__ = (
        CheckConstraint(
            "requester_id != owner_id",
            name="ck_transactions_different_users"
        ),

        CheckConstraint(
            "listing_type IN ('borrow', 'claim')",
            name="ck_transactions_listing_type"
        ),

        CheckConstraint(
            "pricing_type IN ('free', 'paid')",
            name="ck_transactions_pricing_type"
        ),

        CheckConstraint(
            "agreed_price >= 0",
            name="ck_transactions_price_non_negative"
        ),

        CheckConstraint(
            "security_deposit >= 0",
            name="ck_transactions_deposit_non_negative"
        ),

        CheckConstraint(
            """
            (pricing_type = 'free' AND agreed_price = 0)
            OR
            (pricing_type = 'paid' AND agreed_price > 0)
            """,
            name="ck_transactions_price_matches_type"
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
            name="ck_transactions_pricing_configuration"
        ),

        CheckConstraint(
            """
            rental_start_at IS NULL
            OR rental_end_at IS NULL
            OR rental_end_at > rental_start_at
            """,
            name="ck_transactions_valid_rental_period"
        ),

        CheckConstraint(
            """
            status IN (
                'requested',
                'negotiating',
                'accepted',
                'active',
                'return_pending',
                'completed',
                'rejected',
                'cancelled',
                'disputed'
            )
            """,
            name="ck_transactions_status"
        ),
    )

    # Relationships
    listing = relationship(
        "Listing",
        back_populates="transactions"
    )

    requester = relationship(
        "User",
        foreign_keys=[requester_id],
        back_populates="transactions_as_requester"
    )

    owner = relationship(
        "User",
        foreign_keys=[owner_id],
        back_populates="transactions_as_owner"
    )

    conversation = relationship(
        "Conversation",
        back_populates="transaction",
        uselist=False
    )

    reviews = relationship(
        "Review",
        back_populates="transaction"
    )

    reviews = relationship(
        "Review",
        back_populates="transaction",
    )