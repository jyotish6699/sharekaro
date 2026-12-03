from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.conversation import Conversation
from app.models.message import Message
from app.models.user import User
from app.schemas.message import MessageBase, MessageOut, ConversationOut
from app.api.deps import get_current_active_user

router = APIRouter()


@router.get("/conversations", response_model=List[ConversationOut])
def list_conversations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    return db.query(Conversation).filter(
        (Conversation.participant1_id == current_user.id) | (Conversation.participant2_id == current_user.id)
    ).all()


@router.post("/conversations", response_model=ConversationOut)
def create_conversation(
    participant2_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    if participant2_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot start a conversation with yourself")
    if not db.query(User).filter(User.id == participant2_id, User.is_active.is_(True)).first():
        raise HTTPException(status_code=404, detail="Student not found")

    # Check if conversation already exists
    conv = db.query(Conversation).filter(
        ((Conversation.participant1_id == current_user.id) & (Conversation.participant2_id == participant2_id)) |
        ((Conversation.participant1_id == participant2_id) & (Conversation.participant2_id == current_user.id))
    ).first()
    if conv:
        return conv
    db_conv = Conversation(participant1_id=current_user.id, participant2_id=participant2_id)
    db.add(db_conv)
    db.commit()
    db.refresh(db_conv)
    return db_conv


@router.get("/conversations/{conversation_id}/messages", response_model=List[MessageOut])
def get_messages(
    conversation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    conv = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    if conv.participant1_id != current_user.id and conv.participant2_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    return db.query(Message).filter(Message.conversation_id == conversation_id).order_by(Message.created_at).all()


@router.post("/conversations/{conversation_id}/messages", response_model=MessageOut)
def send_message(
    conversation_id: int,
    msg_in: MessageBase,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    conv = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    if conv.participant1_id != current_user.id and conv.participant2_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    db_msg = Message(
        conversation_id=conversation_id,
        sender_id=current_user.id,
        content=msg_in.content,
        transaction_id=msg_in.transaction_id,
    )
    db.add(db_msg)
    db.commit()
    db.refresh(db_msg)
    return db_msg