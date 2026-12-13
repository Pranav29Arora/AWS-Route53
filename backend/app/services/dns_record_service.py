import math

from sqlalchemy import String, asc, cast, desc, func, or_
from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, DomainValidationError, NotFoundError
from app.models.dns_record import DnsRecord
from app.models.hosted_zone import HostedZone
from app.models.user import User
from app.schemas.dns_record import AliasTarget, DnsRecordCreate, DnsRecordOut, DnsRecordUpdate
from app.services.dns_validation import (
    ALL_RECORD_TYPES,
    ALLOWED_USER_RECORD_TYPES,
    ROUTING_POLICIES,
    normalize_record_name,
    validate_record_payload,
)
from app.services.hosted_zone_service import _get_owned_zone_or_raise


def _to_record_out(record: DnsRecord) -> DnsRecordOut:
    alias_obj = AliasTarget(**record.alias_target) if record.alias_target else None
    return DnsRecordOut(
        id=record.id,
        hosted_zone_id=record.hosted_zone_id,
        name=record.name,
        record_type=record.record_type,  # type: ignore[arg-type]
        values=list(record.values or []),
        ttl=record.ttl,
        routing_policy=record.routing_policy,  # type: ignore[arg-type]
        is_alias=record.is_alias,
        alias_target=alias_obj,
        set_identifier=record.set_identifier,
        health_check_id=record.health_check_id,
        routing_config=record.routing_config,
        is_system_record=record.is_system_record,
        created_at=record.created_at,
        updated_at=record.updated_at,
    )


def _check_duplicate_and_cname_conflicts(
    db: Session,
    *,
    zone_id: str,
    record_name: str,
    record_type: str,
    set_identifier: str | None,
    exclude_record_id: str | None = None,
) -> None:
    """Enforce duplicate record-set prevention and RFC CNAME exclusivity rules."""
    dup_query = db.query(DnsRecord).filter(
        DnsRecord.hosted_zone_id == zone_id,
        DnsRecord.name == record_name,
        DnsRecord.record_type == record_type,
        func.coalesce(DnsRecord.set_identifier, "") == (set_identifier or ""),
    )
    if exclude_record_id:
        dup_query = dup_query.filter(DnsRecord.id != exclude_record_id)
    if dup_query.first():
        raise ConflictError(
            f"Record set '{record_name}' ({record_type}) already exists in this hosted zone.",
            code="DUPLICATE_RECORD_SET",
        )

    other_at_name = db.query(DnsRecord).filter(
        DnsRecord.hosted_zone_id == zone_id,
        DnsRecord.name == record_name,
    )
    if exclude_record_id:
        other_at_name = other_at_name.filter(DnsRecord.id != exclude_record_id)

    if record_type == "CNAME":
        existing_other = other_at_name.filter(DnsRecord.record_type != "CNAME").first()
        if existing_other:
            raise ConflictError(
                f"CNAME conflict: '{record_name}' already has a {existing_other.record_type} record.",
                code="CNAME_CONFLICT",
            )
    else:
        existing_cname = other_at_name.filter(DnsRecord.record_type == "CNAME").first()
        if existing_cname:
            raise ConflictError(
                f"CNAME conflict: '{record_name}' already has a CNAME record and cannot coexist with {record_type}.",
                code="CNAME_CONFLICT",
            )


def _get_owned_record(
    db: Session, *, user: User, zone_id: str, record_id: str
) -> tuple[HostedZone, DnsRecord]:
    zone = _get_owned_zone_or_raise(db, user=user, zone_id=zone_id)
    record = (
        db.query(DnsRecord)
        .filter(DnsRecord.id == record_id, DnsRecord.hosted_zone_id == zone.id)
        .first()
    )
    if not record:
        raise NotFoundError(
            f"DNS record '{record_id}' not found in hosted zone '{zone_id}'.",
            code="DNS_RECORD_NOT_FOUND",
        )
    return zone, record


def list_records(
    db: Session,
    *,
    user: User,
    zone_id: str,
    search: str | None = None,
    record_type: str | None = None,
    routing_policy: str | None = None,
    sort_by: str = "name",
    sort_order: str = "asc",
    page: int = 1,
    page_size: int = 25,
) -> tuple[list[DnsRecordOut], int, int]:
    """List DNS records for an owned hosted zone with search, filters, sort, and pagination."""
    zone = _get_owned_zone_or_raise(db, user=user, zone_id=zone_id)
    query = db.query(DnsRecord).filter(DnsRecord.hosted_zone_id == zone.id)

    if search and search.strip():
        term = search.strip()
        query = query.filter(
            or_(
                DnsRecord.id.icontains(term, autoescape=True),
                DnsRecord.name.icontains(term, autoescape=True),
                DnsRecord.record_type.icontains(term, autoescape=True),
                cast(DnsRecord.values, String).icontains(term, autoescape=True),
                cast(DnsRecord.alias_target, String).icontains(term, autoescape=True),
                DnsRecord.set_identifier.icontains(term, autoescape=True),
                DnsRecord.health_check_id.icontains(term, autoescape=True),
            )
        )

    if record_type:
        rtype = record_type.strip().upper()
        if rtype not in ALL_RECORD_TYPES:
            raise DomainValidationError(f"Invalid record_type filter '{record_type}'.")
        query = query.filter(DnsRecord.record_type == rtype)

    if routing_policy:
        rpolicy = routing_policy.strip().upper()
        if rpolicy not in ROUTING_POLICIES:
            raise DomainValidationError(f"Invalid routing_policy filter '{routing_policy}'.")
        query = query.filter(DnsRecord.routing_policy == rpolicy)

    total = query.count()
    total_pages = math.ceil(total / page_size) if total > 0 else 0

    sort_columns = {
        "name": DnsRecord.name,
        "record_type": DnsRecord.record_type,
        "ttl": DnsRecord.ttl,
        "routing_policy": DnsRecord.routing_policy,
        "created_at": DnsRecord.created_at,
        "updated_at": DnsRecord.updated_at,
    }
    sort_col = sort_columns.get(sort_by, DnsRecord.name)
    order_fn = desc if sort_order.lower() == "desc" else asc
    query = query.order_by(
        order_fn(sort_col),
        asc(DnsRecord.record_type),
        asc(DnsRecord.id),
    )

    rows = query.offset((page - 1) * page_size).limit(page_size).all()
    return [_to_record_out(row) for row in rows], total, total_pages


def get_record(db: Session, *, user: User, zone_id: str, record_id: str) -> DnsRecordOut:
    """Retrieve a single DNS record inside an owned hosted zone."""
    _, record = _get_owned_record(db, user=user, zone_id=zone_id, record_id=record_id)
    return _to_record_out(record)


def _prepare_new_record(db: Session, *, zone: HostedZone, payload: DnsRecordCreate) -> DnsRecord:
    if payload.record_type not in ALLOWED_USER_RECORD_TYPES:
        raise DomainValidationError(
            f"Record type '{payload.record_type}' is managed automatically as a system record and cannot be created manually.",
            code="SYSTEM_MANAGED_RECORD_TYPE",
        )

    normalized_name = normalize_record_name(payload.name, zone.name)
    alias_dict = payload.alias_target.model_dump() if payload.alias_target else None

    validated_values, validated_ttl, validated_alias, cleaned_set_id = validate_record_payload(
        record_name=normalized_name,
        zone_name=zone.name,
        record_type=payload.record_type,
        values=payload.values,
        ttl=payload.ttl,
        routing_policy=payload.routing_policy,
        is_alias=payload.is_alias,
        alias_target=alias_dict,
        set_identifier=payload.set_identifier,
    )

    _check_duplicate_and_cname_conflicts(
        db,
        zone_id=zone.id,
        record_name=normalized_name,
        record_type=payload.record_type,
        set_identifier=cleaned_set_id,
    )

    cleaned_health_check = payload.health_check_id.strip() if payload.health_check_id else None
    return DnsRecord(
        hosted_zone_id=zone.id,
        name=normalized_name,
        record_type=payload.record_type,
        values=validated_values,
        ttl=validated_ttl,
        routing_policy=payload.routing_policy,
        is_alias=payload.is_alias,
        alias_target=validated_alias,
        set_identifier=cleaned_set_id,
        health_check_id=cleaned_health_check or None,
        routing_config=payload.routing_config,
        is_system_record=False,
    )


def create_record(
    db: Session, *, user: User, zone_id: str, payload: DnsRecordCreate
) -> DnsRecordOut:
    """Create a validated DNS resource record set in an owned hosted zone."""
    zone = _get_owned_zone_or_raise(db, user=user, zone_id=zone_id)
    record = _prepare_new_record(db, zone=zone, payload=payload)

    try:
        db.add(record)
        db.commit()
    except Exception:
        db.rollback()
        raise

    db.refresh(record)
    return _to_record_out(record)


def batch_create_records(
    db: Session, *, user: User, zone_id: str, payloads: list[DnsRecordCreate]
) -> list[DnsRecordOut]:
    """Create multiple DNS record sets atomically in a single SQLite transaction."""
    zone = _get_owned_zone_or_raise(db, user=user, zone_id=zone_id)
    created_rows: list[DnsRecord] = []

    try:
        for payload in payloads:
            record = _prepare_new_record(db, zone=zone, payload=payload)
            db.add(record)
            db.flush()
            created_rows.append(record)
        db.commit()
    except Exception:
        db.rollback()
        raise

    for row in created_rows:
        db.refresh(row)
    return [_to_record_out(row) for row in created_rows]


def update_record(
    db: Session,
    *,
    user: User,
    zone_id: str,
    record_id: str,
    payload: DnsRecordUpdate,
) -> DnsRecordOut:
    """Update an existing DNS record while enforcing system record and CNAME protections."""
    zone, record = _get_owned_record(db, user=user, zone_id=zone_id, record_id=record_id)
    fields_set = payload.model_fields_set

    if record.is_system_record:
        if "name" in fields_set and payload.name is not None:
            candidate_name = normalize_record_name(payload.name, zone.name)
            if candidate_name != record.name:
                raise DomainValidationError(
                    "Cannot rename a default system NS or SOA record.",
                    code="SYSTEM_RECORD_IMMUTABLE_FIELDS",
                )
        if "record_type" in fields_set and payload.record_type != record.record_type:
            raise DomainValidationError(
                "Cannot change the record type of a default system NS or SOA record.",
                code="SYSTEM_RECORD_IMMUTABLE_FIELDS",
            )
        if "is_alias" in fields_set and payload.is_alias:
            raise DomainValidationError(
                "Default system NS and SOA records cannot be converted to Alias records.",
                code="SYSTEM_RECORD_IMMUTABLE_FIELDS",
            )
        if "routing_policy" in fields_set and payload.routing_policy != "SIMPLE":
            raise DomainValidationError(
                "Default system NS and SOA records must use SIMPLE routing.",
                code="SYSTEM_RECORD_IMMUTABLE_FIELDS",
            )

    next_name = (
        normalize_record_name(payload.name, zone.name)
        if "name" in fields_set and payload.name is not None
        else record.name
    )
    next_type = (
        payload.record_type
        if "record_type" in fields_set and payload.record_type is not None
        else record.record_type
    )
    if not record.is_system_record and next_type not in ALLOWED_USER_RECORD_TYPES:
        raise DomainValidationError(
            f"Cannot change record type to system-managed type '{next_type}'.",
            code="SYSTEM_MANAGED_RECORD_TYPE",
        )

    next_is_alias = (
        payload.is_alias
        if "is_alias" in fields_set and payload.is_alias is not None
        else record.is_alias
    )
    next_values = (
        payload.values
        if "values" in fields_set and payload.values is not None
        else list(record.values or [])
    )
    next_ttl = payload.ttl if "ttl" in fields_set else record.ttl
    next_policy = (
        payload.routing_policy
        if "routing_policy" in fields_set and payload.routing_policy is not None
        else record.routing_policy
    )
    next_set_id = (
        payload.set_identifier if "set_identifier" in fields_set else record.set_identifier
    )
    if "alias_target" in fields_set:
        next_alias = payload.alias_target.model_dump() if payload.alias_target else None
    else:
        next_alias = record.alias_target

    validated_values, validated_ttl, validated_alias, cleaned_set_id = validate_record_payload(
        record_name=next_name,
        zone_name=zone.name,
        record_type=next_type,
        values=next_values,
        ttl=next_ttl,
        routing_policy=next_policy,
        is_alias=next_is_alias,
        alias_target=next_alias,
        set_identifier=next_set_id,
    )

    _check_duplicate_and_cname_conflicts(
        db,
        zone_id=zone.id,
        record_name=next_name,
        record_type=next_type,
        set_identifier=cleaned_set_id,
        exclude_record_id=record.id,
    )

    record.name = next_name
    record.record_type = next_type
    record.values = validated_values
    record.ttl = validated_ttl
    record.routing_policy = next_policy
    record.is_alias = next_is_alias
    record.alias_target = validated_alias
    record.set_identifier = cleaned_set_id
    if "health_check_id" in fields_set:
        record.health_check_id = (
            payload.health_check_id.strip() if payload.health_check_id else None
        )
    if "routing_config" in fields_set:
        record.routing_config = payload.routing_config

    try:
        db.commit()
    except Exception:
        db.rollback()
        raise

    db.refresh(record)
    return _to_record_out(record)


def delete_record(db: Session, *, user: User, zone_id: str, record_id: str) -> None:
    """Delete a non-system DNS record inside an owned hosted zone."""
    _, record = _get_owned_record(db, user=user, zone_id=zone_id, record_id=record_id)
    if record.is_system_record:
        raise ConflictError(
            "Default system NS and SOA records cannot be deleted.",
            code="SYSTEM_RECORD_PROTECTED",
        )

    try:
        db.delete(record)
        db.commit()
    except Exception:
        db.rollback()
        raise


def bulk_delete_records(
    db: Session, *, user: User, zone_id: str, record_ids: list[str]
) -> int:
    """Atomically delete multiple non-system DNS records inside an owned hosted zone."""
    zone = _get_owned_zone_or_raise(db, user=user, zone_id=zone_id)
    unique_ids = list(dict.fromkeys(record_ids))
    records = (
        db.query(DnsRecord)
        .filter(DnsRecord.hosted_zone_id == zone.id, DnsRecord.id.in_(unique_ids))
        .all()
    )
    if len(records) != len(unique_ids):
        raise NotFoundError(
            "One or more selected DNS records were not found in this hosted zone.",
            code="DNS_RECORD_NOT_FOUND",
        )

    protected = [r for r in records if r.is_system_record]
    if protected:
        raise ConflictError(
            "Default system NS and SOA records cannot be deleted.",
            code="SYSTEM_RECORD_PROTECTED",
        )

    try:
        for rec in records:
            db.delete(rec)
        db.commit()
    except Exception:
        db.rollback()
        raise

    return len(records)
