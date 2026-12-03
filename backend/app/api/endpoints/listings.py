import os
from pathlib import Path
from uuid import uuid4
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database import get_db
from app.models.listing import Listing
from app.models.listing_image import ListingImage
from app.models.user import User
from app.models.category import Category
from app.schemas.listing import (
    ListingCreate, ListingUpdate, ListingOut, ListingListOut, ListingImageOut
)
from app.api.deps import get_current_active_user, get_admin_user
from app.config import settings

router = APIRouter()

UPLOAD_DIR = settings.local_storage_path
MAX_IMAGE_COUNT = 5
IMAGE_SIGNATURES = {
    "image/jpeg": (".jpg", lambda data: data.startswith(b"\xff\xd8\xff")),
    "image/png": (".png", lambda data: data.startswith(b"\x89PNG\r\n\x1a\n")),
    "image/gif": (".gif", lambda data: data.startswith((b"GIF87a", b"GIF89a"))),
    "image/webp": (".webp", lambda data: data.startswith(b"RIFF") and data[8:12] == b"WEBP"),
}


def _ensure_upload_dir():
    os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/", response_model=ListingOut, status_code=status.HTTP_201_CREATED)
async def create_listing(
    title: str = Form(...),
    description: str = Form(...),
    category_id: int = Form(...),
    price: float = Form(0.0),
    security_deposit: float = Form(0.0),
    condition: str = Form("good"),
    hostel_block: Optional[str] = Form(None),
    files: List[UploadFile] = File([]),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    _ensure_upload_dir()
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")

    if len(files) > MAX_IMAGE_COUNT:
        raise HTTPException(status_code=400, detail=f"You can upload up to {MAX_IMAGE_COUNT} images")

    max_image_size = settings.max_upload_size_mb * 1024 * 1024
    prepared_files = []
    for file in files:
        image_type = IMAGE_SIGNATURES.get(file.content_type or "")
        if not image_type:
            raise HTTPException(status_code=400, detail="Only JPEG, PNG, GIF, and WEBP images are supported")
        contents = await file.read(max_image_size + 1)
        if len(contents) > max_image_size:
            raise HTTPException(status_code=413, detail=f"Each image must be smaller than {settings.max_upload_size_mb} MB")
        if not image_type[1](contents):
            raise HTTPException(status_code=400, detail="The uploaded file is not a valid supported image")
        prepared_files.append((contents, image_type[0]))

    db_listing = Listing(
        title=title,
        description=description,
        category_id=category_id,
        owner_id=current_user.id,
        price=price,
        security_deposit=security_deposit,
        condition=condition,
        hostel_block=hostel_block,
        is_available=True,
        is_active=True,
    )
    written_files = []
    try:
        db.add(db_listing)
        db.flush()

        for idx, (contents, extension) in enumerate(prepared_files):
            filename = f"listing_{db_listing.id}_{uuid4().hex}{extension}"
            file_path = Path(UPLOAD_DIR) / filename
            file_path.write_bytes(contents)
            written_files.append(file_path)
            db.add(ListingImage(
                listing_id=db_listing.id,
                image_url=f"/uploads/{filename}",
                is_primary=(idx == 0),
            ))

        current_user.active_listings = (current_user.active_listings or 0) + 1
        db.commit()
        db.refresh(db_listing)
    except Exception:
        db.rollback()
        for file_path in written_files:
            file_path.unlink(missing_ok=True)
        raise

    return db_listing

@router.get("/", response_model=List[ListingListOut])
def list_listings(
    skip: int = 0,
    limit: int = 20,
    category_id: Optional[int] = None,
    search: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    is_available: Optional[bool] = None,
    hostel_block: Optional[str] = None,
    free_only: Optional[bool] = None,
    owner_id: Optional[int] = None,
    db: Session = Depends(get_db),
):
    query = db.query(Listing).filter(Listing.is_active == True)
    if category_id:
        query = query.filter(Listing.category_id == category_id)
    if search:
        query = query.filter(Listing.title.ilike(f"%{search}%") | Listing.description.ilike(f"%{search}%"))
    if min_price is not None:
        query = query.filter(Listing.price >= min_price)
    if max_price is not None:
        query = query.filter(Listing.price <= max_price)
    if is_available is not None:
        query = query.filter(Listing.is_available == is_available)
    if hostel_block:
        query = query.filter(Listing.hostel_block == hostel_block)
    if free_only:
        query = query.filter(Listing.price == 0)
    if owner_id is not None:
        query = query.filter(Listing.owner_id == owner_id)

    listings = query.order_by(Listing.created_at.desc()).offset(skip).limit(limit).all()
    result = []
    for l in listings:
        primary = db.query(ListingImage).filter(
            ListingImage.listing_id == l.id, ListingImage.is_primary == True
        ).first()
        owner = db.query(User).filter(User.id == l.owner_id).first()
        result.append(ListingListOut(
            id=l.id,
            title=l.title,
            description=l.description,
            category_id=l.category_id,
            price=l.price,
            security_deposit=l.security_deposit,
            condition=l.condition,
            hostel_block=l.hostel_block,
            is_available=l.is_available,
            owner_id=l.owner_id,
            owner_name=owner.full_name if owner else "",
            primary_image=primary.image_url if primary else None,
            created_at=l.created_at,
        ))
    return result


@router.get("/{listing_id}", response_model=ListingOut)
def get_listing(
    listing_id: int,
    db: Session = Depends(get_db),
):
    listing = db.query(Listing).filter(
        Listing.id == listing_id,
        Listing.is_active == True,
    ).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    return listing


@router.put("/{listing_id}", response_model=ListingOut)
def update_listing(
    listing_id: int,
    listing_in: ListingUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    listing = db.query(Listing).filter(Listing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    if listing.owner_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to edit this listing")
    updates = listing_in.model_dump(exclude_unset=True)
    was_active = listing.is_active
    for field, value in updates.items():
        setattr(listing, field, value)
    if "is_active" in updates and listing.is_active != was_active:
        owner = db.query(User).filter(User.id == listing.owner_id).first()
        if owner:
            owner.active_listings = max(0, owner.active_listings + (1 if listing.is_active else -1))
    db.commit()
    db.refresh(listing)
    return listing


@router.delete("/{listing_id}")
def delete_listing(
    listing_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    listing = db.query(Listing).filter(Listing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    if listing.owner_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to delete this listing")
    if listing.is_active:
        owner = db.query(User).filter(User.id == listing.owner_id).first()
        if owner:
            owner.active_listings = max(0, owner.active_listings - 1)
    listing.is_active = False
    listing.is_available = False
    db.commit()
    return {"message": "Listing removed"}