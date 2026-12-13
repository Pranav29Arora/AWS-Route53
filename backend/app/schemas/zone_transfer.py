from datetime import datetime
from typing import Any, Dict, List

from pydantic import BaseModel, ConfigDict, Field


class ExportedHostedZoneMeta(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    description: str | None
    zone_type: str
    caller_reference: str
    vpc_id: str | None
    vpc_region: str | None
    name_servers: List[str]
    record_count: int
    created_at: datetime
    updated_at: datetime


class ExportedDnsRecord(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    record_type: str
    values: List[str]
    ttl: int | None
    routing_policy: str
    is_alias: bool
    alias_target: Dict[str, Any] | None
    set_identifier: str | None
    health_check_id: str | None
    routing_config: Dict[str, Any] | None
    is_system_record: bool
    created_at: datetime
    updated_at: datetime


class HostedZoneJsonExport(BaseModel):
    format: str = "aws-route53-clone-json-v1"
    exported_at: datetime
    hosted_zone: ExportedHostedZoneMeta
    records: List[ExportedDnsRecord]


class BindExportResponse(BaseModel):
    filename: str
    content: str
    warnings: List[str]
    exported_record_count: int
    skipped_alias_count: int


class BindImportRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    zone_file_text: str = Field(min_length=1, max_length=500_000)
    dry_run: bool = False


class BindImportPreviewRecord(BaseModel):
    name: str
    record_type: str
    values: List[str]
    ttl: int


class BindImportResponse(BaseModel):
    valid: bool
    dry_run: bool
    imported_count: int
    preview_records: List[BindImportPreviewRecord]
    warnings: List[str]
    errors: List[str]
