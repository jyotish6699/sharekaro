import re

from pydantic import BaseModel, EmailStr, Field, field_validator

class RegisterRequest(BaseModel):
    email: EmailStr
    username: str = Field(min_length=3, max_length=50)
    display_name: str = Field(min_length=2, max_length=100)
    password: str = Field(min_length=8, max_length=128)


    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return value.strip().lower()

    @field_validator("username")
    @classmethod
    def validate_username(cls, value: str) -> str:
        value = value.strip().lower()

        if not 3 <= len(value) <= 50:
            raise ValueError("Username must contain 3 to 50 characters.")

        if not re.fullmatch(r"[a-z0-9_]+", value):
            raise ValueError("Username can contain only letters, numbers, and underscores.")

        return value

    @field_validator("display_name")
    @classmethod
    def validate_display_name(cls, value: str) -> str:
        value = value.strip()

        if not 2 <= len(value) <= 100:
            raise ValueError(
                "Display name must contain 2 to 100 characters."
            )
        return value

    @field_validator("password")
    @classmethod
    def validate_password(cls, value: str) -> str:
        if len(value) < 5:
            raise ValueError("Password must be at least 5 characters long.")

        return value


class LoginRequest(BaseModel):
    identifier: str = Field(min_length=1, max_length=255)
    password: str = Field(min_length=5, max_length=100)

    
    