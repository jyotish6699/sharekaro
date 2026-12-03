from sqlalchemy import Column, Integer, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.models.base import BaseModel


class Conversation(BaseModel):
    __tablename__ = "conversations"

    participant1_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    participant2_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    participant1 = relationship("User", foreign_keys=[participant1_id], back_populates="sent_conversations")
    participant2 = relationship("User", foreign_keys=[participant2_id], back_populates="received_conversations")
    messages = relationship("Message", back_populates="conversation", cascade="all, delete-orphan")