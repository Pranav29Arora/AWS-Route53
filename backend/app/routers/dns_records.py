from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.common import PaginatedResponse
from app.schemas.dns_record import (
    BatchCreateRecordsRequest,
    BulkDeleteRecordsRequest,
    DnsRecordCreate,
    DnsRecordOut,
    DnsRecordUpdate,
)
from app.services import dns_record_service

router = APIRouter(prefix="/hosted-zones/{zone_id}/records", tags=["DNS Records"])


@router.get("", response_model=PaginatedResponse[DnsRecordOut])
def list_dns_records(
    zone_id: str,
    search: str | None = Query(default=None, max_length=255),
    record_type: str | None = Query(default=None),
    routing_policy: str | None = Query(default=None),
    sort_by: str = Query(
        default="name",
        pattern="^(name|record_type|ttl|routing_policy|created_at|updated_at)$",
    ),
    sort_order: str = Query(default="asc", pattern="^(asc|desc)$"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=25, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> PaginatedResponse[DnsRecordOut]:
    """List DNS records inside an owned hosted zone."""
    items, total, total_pages = dns_record_service.list_records(
        db,
        user=current_user,
        zone_id=zone_id,
        search=search,
        record_type=record_type,
        routing_policy=routing_policy,
        sort_by=sort_by,
        sort_order=sort_order,
        page=page,
        page_size=page_size,
    )
    return PaginatedResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.post("", response_model=DnsRecordOut, status_code=status.HTTP_201_CREATED)
def create_dns_record(
    zone_id: str,
    payload: DnsRecordCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> DnsRecordOut:
    """Create a validated DNS record set in an owned hosted zone."""
    return dns_record_service.create_record(
        db, user=current_user, zone_id=zone_id, payload=payload
    )


@router.post("/batch", response_model=list[DnsRecordOut], status_code=status.HTTP_201_CREATED)
def batch_create_dns_records(
    zone_id: str,
    payload: BatchCreateRecordsRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[DnsRecordOut]:
    """Create one or more DNS record sets atomically (Quick Create workflow)."""
    return dns_record_service.batch_create_records(
        db, user=current_user, zone_id=zone_id, payloads=payload.records
    )


@router.post("/bulk-delete", status_code=status.HTTP_200_OK)
def bulk_delete_dns_records(
    zone_id: str,
    payload: BulkDeleteRecordsRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict[str, int]:
    """Bulk delete selected non-system DNS records inside an owned hosted zone."""
    deleted_count = dns_record_service.bulk_delete_records(
        db, user=current_user, zone_id=zone_id, record_ids=payload.record_ids
    )
    return {"deleted_count": deleted_count}


@router.get("/{record_id}", response_model=DnsRecordOut)
def get_dns_record(
    zone_id: str,
    record_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> DnsRecordOut:
    """Retrieve a single DNS record inside an owned hosted zone."""
    return dns_record_service.get_record(
        db, user=current_user, zone_id=zone_id, record_id=record_id
    )


@router.patch("/{record_id}", response_model=DnsRecordOut)
def update_dns_record(
    zone_id: str,
    record_id: str,
    payload: DnsRecordUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> DnsRecordOut:
    """Update a DNS record inside an owned hosted zone."""
    return dns_record_service.update_record(
        db, user=current_user, zone_id=zone_id, record_id=record_id, payload=payload
    )


@router.delete("/{record_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_dns_record(
    zone_id: str,
    record_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> None:
    """Delete a non-system DNS record inside an owned hosted zone."""
    dns_record_service.delete_record(
        db, user=current_user, zone_id=zone_id, record_id=record_id
    )
