from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database import get_db
from app.models.conversation import Conversation
from app.models.message import Message
from app.models.notification import Notification
from app.models.user import User
from app.schemas.message import MessageCreate, MessageOut, ConversationOut
from app.api.deps.deps import get_current_active_user

router = APIRouter()


def _fire_notification(db: Session, user_id: int, title: str, content: str, type_: str):
    """Create an in-app notification for a user."""
    db.add(Notification(user_id=user_id, title=title, content=content, type=type_))


@router.get("/conversations", response_model=List[ConversationOut])
def list_conversations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    convs = db.query(Conversation).filter(
        (Conversation.participant1_id == current_user.id)
        | (Conversation.participant2_id == current_user.id)
    ).all()

    result = []
    for c in convs:
        last = (
            db.query(Message)
            .filter(Message.conversation_id == c.id)
            .order_by(Message.created_at.desc())
            .first()
        )
        # Dynamically attach last_message so the schema can serialize it
        c.last_message = last.content if last else None
        result.append(c)
    return result


@router.post("/conversations", response_model=ConversationOut)
def create_or_get_conversation(
    participant2_id: int,
    listing_id: Optional[int] = None,
    listing_title: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    # Return existing conversation if one already exists for this pair
    conv = db.query(Conversation).filter(
        (
            (Conversation.participant1_id == current_user.id)
            & (Conversation.participant2_id == participant2_id)
        )
        | (
            (Conversation.participant1_id == participant2_id)
            & (Conversation.participant2_id == current_user.id)
        )
    ).first()

    if not conv:
        conv = Conversation(
            participant1_id=current_user.id,
            participant2_id=participant2_id,
            listing_id=listing_id,
            listing_title=listing_title,
        )
        db.add(conv)
        db.flush()  # get conv.id before commit

        # Notify the other user that someone wants to chat
        other = db.query(User).filter(User.id == participant2_id).first()
        subject = f'about "{listing_title}"' if listing_title else "about an item"
        _fire_notification(
            db,
            user_id=participant2_id,
            title="New message request",
            content=f"{current_user.full_name} started a conversation with you {subject}.",
            type_="new_message",
        )
        db.commit()
        db.refresh(conv)

    conv.last_message = None
    return conv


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
    return (
        db.query(Message)
        .filter(Message.conversation_id == conversation_id)
        .order_by(Message.created_at)
        .all()
    )


@router.post(
    "/conversations/{conversation_id}/messages",
    response_model=MessageOut,
    status_code=status.HTTP_201_CREATED,
)
def send_message(
    conversation_id: int,
    msg_in: MessageCreate,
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

    # Notify the other participant
    other_id = (
        conv.participant2_id
        if conv.participant1_id == current_user.id
        else conv.participant1_id
    )
    preview = msg_in.content[:80] + ("…" if len(msg_in.content) > 80 else "")
    _fire_notification(
        db,
        user_id=other_id,
        title=f"New message from {current_user.full_name}",
        content=preview,
        type_="new_message",
    )

    db.commit()
    db.refresh(db_msg)
    return db_msg
