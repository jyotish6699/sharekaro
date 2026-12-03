from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timezone

from app.database import get_db
from app.models.transaction import Transaction
from app.models.listing import Listing
from app.models.notification import Notification
from app.models.user import User
from app.schemas.transaction import TransactionCreate, TransactionUpdate, TransactionOut
from app.api.deps import get_current_active_user, get_admin_user

router = APIRouter()


@router.post("/", response_model=TransactionOut, status_code=status.HTTP_201_CREATED)
def create_transaction(
    tx_in: TransactionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    listing = db.query(Listing).filter(Listing.id == tx_in.listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    if not listing.is_active:
        raise HTTPException(status_code=400, detail="Listing is no longer active")
    if listing.owner_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot borrow your own listing")
    if not listing.is_available:
        raise HTTPException(status_code=400, detail="Listing is not available")
    open_request = db.query(Transaction).filter(
        Transaction.listing_id == listing.id,
        Transaction.status.in_(("requested", "negotiating", "agreed", "handed_over", "received", "returned")),
    ).first()
    if open_request:
        raise HTTPException(status_code=409, detail="This item already has an open borrowing request")

    agreed_price = tx_in.agreed_price if tx_in.agreed_price is not None else listing.price
    security_deposit = tx_in.security_deposit if tx_in.security_deposit is not None else listing.security_deposit

    db_tx = Transaction(
        listing_id=tx_in.listing_id,
        borrower_id=current_user.id,
        owner_id=listing.owner_id,
        status="requested",
        agreed_price=agreed_price,
        security_deposit=security_deposit,
        start_date=tx_in.start_date,
        end_date=tx_in.end_date,
    )
    db.add(db_tx)
    db.add(Notification(
        user_id=listing.owner_id,
        title="New borrowing request",
        content=f"{current_user.full_name} requested {listing.title}.",
        type="transaction",
    ))
    db.commit()
    db.refresh(db_tx)
    return db_tx


@router.get("/", response_model=List[TransactionOut])
def list_transactions(
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    return db.query(Transaction).filter(
        (Transaction.borrower_id == current_user.id) | (Transaction.owner_id == current_user.id)
    ).order_by(Transaction.created_at.desc()).offset(skip).limit(limit).all()


@router.get("/{tx_id}", response_model=TransactionOut)
def get_transaction(
    tx_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    tx = db.query(Transaction).filter(Transaction.id == tx_id).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    if tx.borrower_id != current_user.id and tx.owner_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    return tx


@router.put("/{tx_id}", response_model=TransactionOut)
def update_transaction(
    tx_id: int,
    tx_in: TransactionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    tx = db.query(Transaction).filter(Transaction.id == tx_id).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    if tx.owner_id != current_user.id and tx.borrower_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    update_data = tx_in.model_dump(exclude_unset=True)
    if "status" in update_data:
        new_status = update_data["status"]
        previous_status = tx.status
        valid_transitions = {
            "requested": ["negotiating", "agreed", "cancelled"],
            "negotiating": ["agreed", "cancelled"],
            "agreed": ["handed_over", "cancelled"],
            "handed_over": ["received"],
            "received": ["returned"],
            "returned": ["completed"],
        }
        if previous_status not in valid_transitions or new_status not in valid_transitions[previous_status]:
            raise HTTPException(status_code=400, detail=f"Invalid status transition from {previous_status} to {new_status}")

        owner_transitions = {
            ("requested", "agreed"),
            ("negotiating", "agreed"),
            ("agreed", "handed_over"),
            ("returned", "completed"),
        }
        borrower_transitions = {
            ("handed_over", "received"),
            ("received", "returned"),
        }
        transition = (previous_status, new_status)
        if current_user.role != "admin":
            if transition in owner_transitions and current_user.id != tx.owner_id:
                raise HTTPException(status_code=403, detail="Only the item owner can perform this step")
            if transition in borrower_transitions and current_user.id != tx.borrower_id:
                raise HTTPException(status_code=403, detail="Only the borrower can perform this step")

        if new_status == "agreed" and not tx.listing.is_available:
            raise HTTPException(status_code=409, detail="This item is no longer available")

    for field, value in update_data.items():
        setattr(tx, field, value)

    if "status" in update_data:
        now = datetime.now(timezone.utc)
        if update_data["status"] == "agreed":
            tx.listing.is_available = False
        elif update_data["status"] == "handed_over":
            tx.handover_confirmed_at = now
        elif update_data["status"] == "received":
            tx.receipt_confirmed_at = now
        elif update_data["status"] == "returned":
            tx.return_confirmed_at = now
        elif update_data["status"] == "completed":
            tx.owner_return_confirmed_at = now
            tx.listing.is_available = True
            tx.owner.completed_transactions += 1
            tx.borrower.completed_transactions += 1
        elif update_data["status"] == "cancelled" and previous_status == "agreed":
            tx.listing.is_available = True

        recipient_id = tx.borrower_id if current_user.id == tx.owner_id else tx.owner_id
        if current_user.role == "admin":
            recipient_id = tx.borrower_id
        db.add(Notification(
            user_id=recipient_id,
            title="Borrowing request updated",
            content=f"The request for {tx.listing.title} is now {update_data['status'].replace('_', ' ')}.",
            type="transaction",
        ))

    db.commit()
    db.refresh(tx)
    return tx


@router.get("/admin/all", response_model=List[TransactionOut])
def admin_list_transactions(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user),
):
    return db.query(Transaction).offset(skip).limit(limit).all()