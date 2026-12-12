from typing import Any, Generic, List, TypeVar

from pydantic import BaseModel, Field

T = TypeVar("T")


class HealthResponse(BaseModel):
    """Health check payload."""

    status: str
    service: str
    environment: str
    database: str


class ErrorResponse(BaseModel):
    """Consistent structured API error response."""

    detail: str
    code: str
    errors: Any | None = None


class PaginatedResponse(BaseModel, Generic[T]):
    """Generic paginated collection response."""

    items: List[T]
    total: int = Field(ge=0)
    page: int = Field(ge=1)
    page_size: int = Field(ge=1)
    total_pages: int = Field(ge=0)
