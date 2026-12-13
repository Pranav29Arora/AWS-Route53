from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.common import PaginatedResponse
from app.schemas.hosted_zone import HostedZoneCreate, HostedZoneOut, HostedZoneUpdate
from app.schemas.zone_transfer import (
    BindExportResponse,
    BindImportRequest,
    BindImportResponse,
    HostedZoneJsonExport,
)
from app.services import hosted_zone_service, zone_transfer_service

router = APIRouter(prefix="/hosted-zones", tags=["Hosted Zones"])


@router.get("", response_model=PaginatedResponse[HostedZoneOut])
def list_hosted_zones(
    search: str | None = Query(default=None, max_length=255),
    zone_type: str | None = Query(default=None),
    sort_by: str = Query(
        default="name",
        pattern="^(name|zone_type|record_count|created_at|updated_at)$",
    ),
    sort_order: str = Query(default="asc", pattern="^(asc|desc)$"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=25, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> PaginatedResponse[HostedZoneOut]:
    """List hosted zones owned by the authenticated user."""
    items, total, total_pages = hosted_zone_service.list_hosted_zones(
        db,
        user=current_user,
        search=search,
        zone_type=zone_type,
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


@router.post("", response_model=HostedZoneOut, status_code=status.HTTP_201_CREATED)
def create_hosted_zone(
    payload: HostedZoneCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> HostedZoneOut:
    """Create a public or private hosted zone with default NS and SOA records."""
    return hosted_zone_service.create_hosted_zone(db, user=current_user, payload=payload)


@router.get("/{zone_id}", response_model=HostedZoneOut)
def get_hosted_zone(
    zone_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> HostedZoneOut:
    """Get details for a single hosted zone."""
    return hosted_zone_service.get_hosted_zone(db, user=current_user, zone_id=zone_id)


@router.patch("/{zone_id}", response_model=HostedZoneOut)
def update_hosted_zone(
    zone_id: str,
    payload: HostedZoneUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> HostedZoneOut:
    """Update permitted hosted zone fields (description)."""
    return hosted_zone_service.update_hosted_zone(
        db, user=current_user, zone_id=zone_id, payload=payload
    )


@router.delete("/{zone_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_hosted_zone(
    zone_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> None:
    """Delete an empty hosted zone (no non-default user DNS records)."""
    hosted_zone_service.delete_hosted_zone(db, user=current_user, zone_id=zone_id)


@router.get("/{zone_id}/export/json", response_model=HostedZoneJsonExport)
def export_hosted_zone_json(
    zone_id: str,
    record_ids: str | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> HostedZoneJsonExport:
    """Export hosted zone metadata and records (or selected record IDs) as JSON."""
    ids = [s for s in record_ids.split(",") if s.strip()] if record_ids is not None else None
    return zone_transfer_service.export_zone_json(
        db, user=current_user, zone_id=zone_id, record_ids=ids
    )


@router.get("/{zone_id}/export/bind", response_model=BindExportResponse)
def export_hosted_zone_bind(
    zone_id: str,
    record_ids: str | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> BindExportResponse:
    """Export hosted zone records (or selected record IDs) in BIND zone format."""
    ids = [s for s in record_ids.split(",") if s.strip()] if record_ids is not None else None
    return zone_transfer_service.export_zone_bind(
        db, user=current_user, zone_id=zone_id, record_ids=ids
    )


@router.post("/{zone_id}/import/bind", response_model=BindImportResponse)
def import_hosted_zone_bind(
    zone_id: str,
    payload: BindImportRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> BindImportResponse:
    """Preview or transactionally import DNS records from a BIND zone file."""
    return zone_transfer_service.import_zone_bind(
        db,
        user=current_user,
        zone_id=zone_id,
        zone_file_text=payload.zone_file_text,
        dry_run=payload.dry_run,
    )
