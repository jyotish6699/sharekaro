
from sqlalchemy import (
    Column,
    String,
    Text,
    Integer,
    ForeignKey,
)
from sqlalchemy.orm import relationship

from app.models.base import BaseModel


class Report(BaseModel):
    __tablename__ = "reports"

    # Users involved in the report
    reporter_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    reported_user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=True
    )

    # Related marketplace records
    listing_id = Column(
        Integer,
        ForeignKey("listings.id"),
        nullable=True
    )

    transaction_id = Column(
        Integer,
        ForeignKey("transactions.id"),
        nullable=True
    )

    # Report details
    reason = Column(
        String(255),
        nullable=False
    )

    description = Column(
        Text,
        nullable=True
    )

    status = Column(
        String(50),
        default="open",
        nullable=False
    )

    # Relationships
    reporter = relationship(
        "User",
        foreign_keys=[reporter_id],
        back_populates="reports"
    )

    reported_user = relationship(
        "User",
        foreign_keys=[reported_user_id],
        back_populates="reported_reports"
    )
