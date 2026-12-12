from datetime import datetime
from typing import List, Literal

from pydantic import BaseModel, ConfigDict, Field

ZoneType = Literal["PUBLIC", "PRIVATE"]


class HostedZoneCreate(BaseModel):
    """Payload to create a Route 53 hosted zone."""

    model_config = ConfigDict(extra="forbid")

    name: str = Field(min_length=1, max_length=255)
    zone_type: ZoneType = "PUBLIC"
    description: str | None = Field(default=None, max_length=256)
    vpc_id: str | None = Field(default=None, max_length=64)
    vpc_region: str | None = Field(default=None, max_length=32)


class HostedZoneUpdate(BaseModel):
    """Restricted payload for updating hosted zone fields permitted by Route 53."""

    model_config = ConfigDict(extra="forbid")

    description: str | None = Field(default=None, max_length=256)


class HostedZoneOut(BaseModel):
    """Hosted zone response representation."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    name: str
    description: str | None
    zone_type: ZoneType
    caller_reference: str
    vpc_id: str | None
    vpc_region: str | None
    name_servers: List[str]
    record_count: int
    created_at: datetime
    updated_at: datetime
