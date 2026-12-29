from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr

class UserResponse(BaseModel):
    id: int
    email: EmailStr
    username: str
    display_name: str

    is_active: bool
    is_email_verified: bool
    role: str

    country: str | None = None
    state: str | None = None
    locality: str | None = None
    bio: str | None = None
    profile_photo: str | None = None

    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class UserProfileUpdate(BaseModel):
    display_name: str | None = None
    country: str | None = None
    state: str | None = None
    locality: str | None = None
    bio: str | None = None
    profile_photo: str | None = None