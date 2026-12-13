from datetime import datetime, timezone
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class LoginRequest(BaseModel):
    """Login request payload supporting email (primary) or username."""

    model_config = ConfigDict(extra="forbid")

    email: str | None = Field(default=None, min_length=1, max_length=255)
    username: str | None = Field(default=None, min_length=1, max_length=64)
    password: str = Field(min_length=1, max_length=128)

    @model_validator(mode="after")
    def require_identifier(self) -> "LoginRequest":
        if not (self.email and self.email.strip()) and not (
            self.username and self.username.strip()
        ):
            raise ValueError("Either email or username must be provided.")
        return self


class RegisterRequest(BaseModel):
    """User registration payload."""

    model_config = ConfigDict(extra="forbid")

    username: str = Field(min_length=2, max_length=64, pattern=r"^[a-zA-Z0-9._-]+$")
    email: str = Field(
        min_length=5, max_length=255, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$"
    )
    password: str = Field(min_length=6, max_length=128)


class UserOut(BaseModel):
    """Public user representation (never exposes password_hash)."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    username: str
    email: str
    created_at: datetime
    updated_at: datetime


class AuthSessionResponse(BaseModel):
    """Authenticated session response (session token stays in HttpOnly cookie)."""

    user: UserOut
    expires_at: datetime

    @field_validator("expires_at")
    @classmethod
    def utc_expiration(cls, value: datetime) -> datetime:
        # SQLite returns UTC timestamps without a timezone.
        return value if value.tzinfo else value.replace(tzinfo=timezone.utc)


class UserPreferenceOut(BaseModel):
    """Persisted UI preferences."""

    model_config = ConfigDict(from_attributes=True)

    theme_mode: Literal["light", "dark"] = "light"
    table_page_size: int = Field(default=25, ge=10, le=100)


class UserPreferenceUpdate(BaseModel):
    """Partial UI preferences update."""

    model_config = ConfigDict(extra="forbid")

    theme_mode: Literal["light", "dark"] | None = None
    table_page_size: int | None = Field(default=None, ge=10, le=100)
