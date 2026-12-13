from datetime import datetime
from typing import Any, Dict, List, Literal

from pydantic import BaseModel, ConfigDict, Field

RecordType = Literal[
    "A",
    "AAAA",
    "CNAME",
    "TXT",
    "MX",
    "NS",
    "PTR",
    "SRV",
    "CAA",
    "SOA",
]

RoutingPolicy = Literal[
    "SIMPLE",
    "WEIGHTED",
    "LATENCY",
    "FAILOVER",
    "GEOLOCATION",
    "IP_BASED",
    "MULTIVALUE",
]


class AliasTarget(BaseModel):
    """AWS Route 53 Alias target configuration."""

    model_config = ConfigDict(extra="forbid")

    hosted_zone_id: str = Field(min_length=1, max_length=32)
    dns_name: str = Field(min_length=1, max_length=255)
    evaluate_target_health: bool = False


class DnsRecordCreate(BaseModel):
    """Payload to create a DNS resource record set."""

    model_config = ConfigDict(extra="forbid")

    name: str = Field(max_length=255)
    record_type: RecordType
    values: List[str] = Field(default_factory=list)
    ttl: int | None = Field(default=300, strict=True, ge=0, le=2_147_483_647)
    routing_policy: RoutingPolicy = "SIMPLE"
    is_alias: bool = False
    alias_target: AliasTarget | None = None
    set_identifier: str | None = Field(default=None, max_length=128)
    health_check_id: str | None = Field(default=None, max_length=64)
    routing_config: Dict[str, Any] | None = None


class DnsRecordUpdate(BaseModel):
    """Payload to update an existing DNS resource record set."""

    model_config = ConfigDict(extra="forbid")

    name: str | None = Field(default=None, max_length=255)
    record_type: RecordType | None = None
    values: List[str] | None = None
    ttl: int | None = Field(default=None, strict=True, ge=0, le=2_147_483_647)
    routing_policy: RoutingPolicy | None = None
    is_alias: bool | None = None
    alias_target: AliasTarget | None = None
    set_identifier: str | None = Field(default=None, max_length=128)
    health_check_id: str | None = Field(default=None, max_length=64)
    routing_config: Dict[str, Any] | None = None


class DnsRecordOut(BaseModel):
    """DNS record response representation."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    hosted_zone_id: str
    name: str
    record_type: RecordType
    values: List[str]
    ttl: int | None
    routing_policy: RoutingPolicy
    is_alias: bool
    alias_target: AliasTarget | None
    set_identifier: str | None
    health_check_id: str | None = None
    routing_config: Dict[str, Any] | None = None
    is_system_record: bool
    created_at: datetime
    updated_at: datetime


class BatchCreateRecordsRequest(BaseModel):
    """Payload to atomically create one or more DNS record sets (Quick Create)."""

    model_config = ConfigDict(extra="forbid")

    records: List[DnsRecordCreate] = Field(min_length=1, max_length=50)


class BulkDeleteRecordsRequest(BaseModel):
    """Payload to bulk delete non-system DNS records."""

    model_config = ConfigDict(extra="forbid")

    record_ids: List[str] = Field(min_length=1, max_length=200)
