
from sqlalchemy import (
    Column,
    Integer,
    ForeignKey,
    Text,
    CheckConstraint,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship

from app.models.base import BaseModel


class Review(BaseModel):
    __tablename__ = "reviews"

    transaction_id = Column(
        Integer,
        ForeignKey("transactions.id"),
        nullable=False,
    )

    reviewer_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
    )

    reviewee_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
    )

    rating = Column(
        Integer,
        nullable=False,
    )

    comment = Column(
        Text,
        nullable=True,
    )

    __table_args__ = (
        CheckConstraint(
            "rating >= 1 AND rating <= 5",
            name="ck_reviews_rating",
        ),
        CheckConstraint(
            "reviewer_id != reviewee_id",
            name="ck_reviews_different_users",
        ),
        UniqueConstraint(
            "transaction_id",
            "reviewer_id",
            name="uq_reviews_transaction_reviewer",
        ),
    )

    # Relationships
    transaction = relationship(
        "Transaction",
        back_populates="reviews",
    )

    reviewer = relationship(
        "User",
        foreign_keys=[reviewer_id],
        back_populates="reviews_given",
    )

    reviewee = relationship(
        "User",
        foreign_keys=[reviewee_id],
        back_populates="reviews_received",
    )
