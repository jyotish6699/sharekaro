
from sqlalchemy import Column, String, Text, Boolean
from sqlalchemy.orm import relationship

from app.models.base import BaseModel


class Category(BaseModel):
    __tablename__ = "categories"

    name = Column(
        String(100),
        nullable=False,
        unique=True,
    )

    slug = Column(
        String(120),
        nullable=False,
        unique=True,
    )

    description = Column(
        Text,
        nullable=True,
    )

    is_active = Column(
        Boolean,
        default=True,
        nullable=False,
    )

    # Relationships
    listings = relationship(
        "Listing",
        back_populates="category",
    )

    wanted_requests = relationship(
        "WantedRequest",
        back_populates="category",
    )
