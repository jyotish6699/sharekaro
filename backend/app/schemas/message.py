from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class MessageBase(BaseModel):
    content: str
    transaction_id: Optional[int] = None


class MessageCreate(MessageBase):
    conversation_id: int


class MessageOut(MessageBase):
    id: int
    conversation_id: int
    sender_id: int
    is_read: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class ConversationBase(BaseModel):
    participant1_id: int
    participant2_id: int


class ConversationOut(ConversationBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}