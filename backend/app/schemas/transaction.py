from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class TransactionBase(BaseModel):
    listing_id: int
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None


class TransactionCreate(TransactionBase):
    agreed_price: Optional[float] = Field(default=None, ge=0)
    security_deposit: Optional[float] = Field(default=None, ge=0)


class TransactionUpdate(BaseModel):
    status: Optional[str] = None
    agreed_price: Optional[float] = Field(default=None, ge=0)
    security_deposit: Optional[float] = Field(default=None, ge=0)
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    handover_confirmed_at: Optional[datetime] = None
    receipt_confirmed_at: Optional[datetime] = None
    return_confirmed_at: Optional[datetime] = None
    owner_return_confirmed_at: Optional[datetime] = None
    is_overdue: Optional[bool] = None


class TransactionOut(TransactionBase):
    id: int
    borrower_id: int
    owner_id: int
    listing_title: str
    listing_image: Optional[str] = None
    borrower_name: str
    owner_name: str
    status: str
    agreed_price: float
    security_deposit: float
    is_overdue: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}