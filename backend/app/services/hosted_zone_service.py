import math
import secrets
import string
import uuid

from sqlalchemy import asc, desc, func, or_
from sqlalchemy.orm import Session

from app.core.exceptions import (
    ConflictError,
    DomainValidationError,
    ForbiddenError,
    NotFoundError,
)
from app.models.dns_record import DnsRecord
from app.models.hosted_zone import HostedZone
from app.models.user import User
from app.schemas.hosted_zone import HostedZoneCreate, HostedZoneOut, HostedZoneUpdate
from app.services.dns_validation import normalize_domain_name

_ZONE_ID_ALPHABET = string.ascii_uppercase + string.digits


def generate_hosted_zone_id() -> str:
    """Generate a realistic AWS Route 53 hosted zone ID (e.g., Z0123456789ABCDEFGH)."""
    suffix = "".join(secrets.choice(_ZONE_ID_ALPHABET) for _ in range(19))
    return f"Z0{suffix}"


def generate_mock_name_servers() -> list[str]:
    """Generate 4 realistic Route 53 authoritative name server hostnames."""
    tlds = ["com", "net", "co.uk", "org"]
    servers: list[str] = []
    for idx, tld in enumerate(tlds):
        host_num = 100 + secrets.randbelow(1900) + idx * 17
        net_num = 10 + secrets.randbelow(54)
        servers.append(f"ns-{host_num}.awsdns-{net_num:02d}.{tld}")
    return servers


def _to_hosted_zone_out(zone: HostedZone, record_count: int) -> HostedZoneOut:
    return HostedZoneOut(
        id=zone.id,
        user_id=zone.user_id,
        name=zone.name,
        description=zone.description,
        zone_type=zone.zone_type,  # type: ignore[arg-type]
        caller_reference=zone.caller_reference,
        vpc_id=zone.vpc_id,
        vpc_region=zone.vpc_region,
        name_servers=list(zone.name_servers or []),
        record_count=record_count,
        created_at=zone.created_at,
        updated_at=zone.updated_at,
    )


def create_hosted_zone(
    db: Session, *, user: User, payload: HostedZoneCreate
) -> HostedZoneOut:
    """Create a hosted zone and provision default system NS & SOA records atomically."""
    normalized_name = normalize_domain_name(payload.name)

    if payload.zone_type == "PUBLIC" and (payload.vpc_id or payload.vpc_region):
        raise DomainValidationError(
            "VPC association fields apply only to PRIVATE hosted zones.",
            code="INVALID_ZONE_VPC",
        )

    vpc_id = payload.vpc_id.strip() if payload.vpc_id else None
    vpc_region = payload.vpc_region.strip() if payload.vpc_region else None
    if payload.zone_type == "PRIVATE":
        vpc_id = vpc_id or f"vpc-{secrets.token_hex(4)}"
        vpc_region = vpc_region or "us-east-1"

    zone_id = generate_hosted_zone_id()
    while db.query(HostedZone.id).filter(HostedZone.id == zone_id).first():
        zone_id = generate_hosted_zone_id()

    if payload.zone_type == "PUBLIC":
        name_servers = generate_mock_name_servers()
        ns_values = [f"{ns}." for ns in name_servers]
        soa_primary = f"{name_servers[0]}."
        soa_value = f"{soa_primary} awsdns-hostmaster.amazon.com. 1 7200 900 1209600 86400"
        soa_ttl = 900
    else:
        name_servers = [
            "ns-0.awsdns-00.internal",
            "ns-512.awsdns-01.internal",
            "ns-1024.awsdns-02.internal",
            "ns-1536.awsdns-03.internal",
        ]
        ns_values = [f"{ns}." for ns in name_servers]
        soa_value = f"{ns_values[0]} awsdns-hostmaster.amazon.com. 1 7200 900 1209600 60"
        soa_ttl = 60

    zone = HostedZone(
        id=zone_id,
        user_id=user.id,
        name=normalized_name,
        description=payload.description.strip() if payload.description else None,
        zone_type=payload.zone_type,
        caller_reference=f"r53-{uuid.uuid4()}",
        vpc_id=vpc_id,
        vpc_region=vpc_region,
        name_servers=name_servers,
    )
    ns_record = DnsRecord(
        hosted_zone_id=zone_id,
        name=normalized_name,
        record_type="NS",
        values=ns_values,
        ttl=172800,
        routing_policy="SIMPLE",
        is_alias=False,
        alias_target=None,
        set_identifier=None,
        is_system_record=True,
    )
    soa_record = DnsRecord(
        hosted_zone_id=zone_id,
        name=normalized_name,
        record_type="SOA",
        values=[soa_value],
        ttl=soa_ttl,
        routing_policy="SIMPLE",
        is_alias=False,
        alias_target=None,
        set_identifier=None,
        is_system_record=True,
    )

    try:
        db.add(zone)
        db.flush()
        db.add_all([ns_record, soa_record])
        db.commit()
    except Exception:
        db.rollback()
        raise

    db.refresh(zone)
    return _to_hosted_zone_out(zone, record_count=2)


def _get_owned_zone_or_raise(db: Session, *, user: User, zone_id: str) -> HostedZone:
    zone = db.query(HostedZone).filter(HostedZone.id == zone_id).first()
    if not zone:
        raise NotFoundError(f"Hosted zone '{zone_id}' not found.", code="HOSTED_ZONE_NOT_FOUND")
    if zone.user_id != user.id:
        raise ForbiddenError(
            "You do not have permission to access this hosted zone.",
            code="HOSTED_ZONE_FORBIDDEN",
        )
    return zone


def get_hosted_zone(db: Session, *, user: User, zone_id: str) -> HostedZoneOut:
    """Retrieve a single hosted zone owned by the authenticated user."""
    zone = _get_owned_zone_or_raise(db, user=user, zone_id=zone_id)
    record_count = (
        db.query(func.count(DnsRecord.id))
        .filter(DnsRecord.hosted_zone_id == zone.id)
        .scalar()
        or 0
    )
    return _to_hosted_zone_out(zone, int(record_count))


def list_hosted_zones(
    db: Session,
    *,
    user: User,
    search: str | None = None,
    zone_type: str | None = None,
    sort_by: str = "name",
    sort_order: str = "asc",
    page: int = 1,
    page_size: int = 25,
) -> tuple[list[HostedZoneOut], int, int]:
    """List hosted zones owned by the user with search, filtering, sorting, and pagination."""
    record_count_expr = func.count(DnsRecord.id).label("record_count")

    query = (
        db.query(HostedZone, record_count_expr)
        .outerjoin(DnsRecord, DnsRecord.hosted_zone_id == HostedZone.id)
        .filter(HostedZone.user_id == user.id)
        .group_by(HostedZone.id)
    )

    if search and search.strip():
        term = search.strip()
        query = query.filter(
            or_(
                HostedZone.name.icontains(term, autoescape=True),
                HostedZone.id.icontains(term, autoescape=True),
                HostedZone.description.icontains(term, autoescape=True),
            )
        )

    if zone_type:
        normalized_type = zone_type.strip().upper()
        if normalized_type not in ("PUBLIC", "PRIVATE"):
            raise DomainValidationError("zone_type filter must be PUBLIC or PRIVATE.")
        query = query.filter(HostedZone.zone_type == normalized_type)

    total = query.count()
    total_pages = math.ceil(total / page_size) if total > 0 else 0

    sort_columns = {
        "name": HostedZone.name,
        "zone_type": HostedZone.zone_type,
        "record_count": record_count_expr,
        "created_at": HostedZone.created_at,
        "updated_at": HostedZone.updated_at,
    }
    sort_col = sort_columns.get(sort_by, HostedZone.name)
    order_fn = desc if sort_order.lower() == "desc" else asc
    query = query.order_by(order_fn(sort_col), asc(HostedZone.id))

    rows = query.offset((page - 1) * page_size).limit(page_size).all()
    items = [_to_hosted_zone_out(zone, int(count or 0)) for zone, count in rows]
    return items, total, total_pages


def update_hosted_zone(
    db: Session, *, user: User, zone_id: str, payload: HostedZoneUpdate
) -> HostedZoneOut:
    """Update editable fields (description) on a hosted zone."""
    zone = _get_owned_zone_or_raise(db, user=user, zone_id=zone_id)
    if "description" in payload.model_fields_set:
        zone.description = payload.description.strip() if payload.description else None
    try:
        db.commit()
    except Exception:
        db.rollback()
        raise
    db.refresh(zone)
    return get_hosted_zone(db, user=user, zone_id=zone.id)


def delete_hosted_zone(db: Session, *, user: User, zone_id: str) -> None:
    """Delete a hosted zone if it contains no non-default user DNS records."""
    zone = _get_owned_zone_or_raise(db, user=user, zone_id=zone_id)
    non_system_count = (
        db.query(func.count(DnsRecord.id))
        .filter(
            DnsRecord.hosted_zone_id == zone.id,
            DnsRecord.is_system_record.is_(False),
        )
        .scalar()
        or 0
    )
    if non_system_count > 0:
        raise ConflictError(
            "HostedZoneNotEmpty: Cannot delete hosted zone while non-default DNS records exist.",
            code="HOSTED_ZONE_NOT_EMPTY",
        )

    try:
        db.delete(zone)
        db.commit()
    except Exception:
        db.rollback()
        raise
