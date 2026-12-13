from datetime import datetime, timezone
import re
from typing import List

import dns.exception
import dns.name
import dns.rdataclass
import dns.rdatatype
import dns.zone
from sqlalchemy.orm import Session

from app.core.exceptions import DomainValidationError
from app.models.dns_record import DnsRecord
from app.models.user import User
from app.schemas.zone_transfer import (
    BindExportResponse,
    BindImportPreviewRecord,
    BindImportResponse,
    ExportedDnsRecord,
    ExportedHostedZoneMeta,
    HostedZoneJsonExport,
)
from app.services.dns_validation import (
    ALLOWED_USER_RECORD_TYPES,
    normalize_record_name,
    validate_record_payload,
)
from app.services.hosted_zone_service import _get_owned_zone_or_raise

_DIRECTIVE_BLOCK_RE = re.compile(r"(?im)^\s*\$(INCLUDE|GENERATE)\b")


def _fetch_zone_records(
    db: Session,
    *,
    zone_id: str,
    record_ids: List[str] | None = None,
) -> List[DnsRecord]:
    query = db.query(DnsRecord).filter(DnsRecord.hosted_zone_id == zone_id)
    if record_ids is not None:
        cleaned_ids = [rid.strip() for rid in record_ids if rid and rid.strip()]
        if not cleaned_ids:
            return []
        query = query.filter(DnsRecord.id.in_(cleaned_ids))
    return query.order_by(DnsRecord.is_system_record.desc(), DnsRecord.name.asc(), DnsRecord.record_type.asc()).all()


def export_zone_json(
    db: Session,
    *,
    user: User,
    zone_id: str,
    record_ids: List[str] | None = None,
) -> HostedZoneJsonExport:
    """Export hosted zone metadata and records to a sanitized JSON structure."""
    zone = _get_owned_zone_or_raise(db, user=user, zone_id=zone_id)
    all_count = db.query(DnsRecord).filter(DnsRecord.hosted_zone_id == zone.id).count()
    records = _fetch_zone_records(db, zone_id=zone.id, record_ids=record_ids)

    return HostedZoneJsonExport(
        exported_at=datetime.now(timezone.utc),
        hosted_zone=ExportedHostedZoneMeta(
            id=zone.id,
            name=zone.name,
            description=zone.description,
            zone_type=zone.zone_type,
            caller_reference=zone.caller_reference,
            vpc_id=zone.vpc_id,
            vpc_region=zone.vpc_region,
            name_servers=list(zone.name_servers or []),
            record_count=all_count,
            created_at=zone.created_at,
            updated_at=zone.updated_at,
        ),
        records=[
            ExportedDnsRecord(
                id=rec.id,
                name=rec.name,
                record_type=rec.record_type,
                values=list(rec.values or []),
                ttl=rec.ttl,
                routing_policy=rec.routing_policy,
                is_alias=rec.is_alias,
                alias_target=rec.alias_target,
                set_identifier=rec.set_identifier,
                health_check_id=rec.health_check_id,
                routing_config=rec.routing_config,
                is_system_record=rec.is_system_record,
                created_at=rec.created_at,
                updated_at=rec.updated_at,
            )
            for rec in records
        ],
    )


def _format_bind_owner(record_fqdn: str, zone_fqdn: str) -> str:
    rec_lower = record_fqdn.rstrip(".").lower()
    zone_lower = zone_fqdn.rstrip(".").lower()
    if rec_lower == zone_lower:
        return "@"
    suffix = f".{zone_lower}"
    if rec_lower.endswith(suffix):
        return rec_lower[: -len(suffix)]
    return f"{rec_lower}."


def _format_bind_txt(value: str) -> str:
    stripped = value.strip()
    if len(stripped) >= 2 and stripped.startswith('"') and stripped.endswith('"'):
        return stripped
    escaped = stripped.replace("\\", "\\\\").replace('"', '\\"')
    return f'"{escaped}"'


def export_zone_bind(
    db: Session,
    *,
    user: User,
    zone_id: str,
    record_ids: List[str] | None = None,
) -> BindExportResponse:
    """Export hosted zone records in standard BIND zone file format with Route 53 warnings."""
    zone = _get_owned_zone_or_raise(db, user=user, zone_id=zone_id)
    records = _fetch_zone_records(db, zone_id=zone.id, record_ids=record_ids)

    lines: List[str] = [
        f"; AWS Route 53 Clone BIND Zone Export",
        f"; Hosted Zone: {zone.name} ({zone.id}, {zone.zone_type})",
        f"; Exported at: {datetime.now(timezone.utc).isoformat()}",
        f"$ORIGIN {zone.name}",
        "$TTL 300",
        "",
    ]
    warnings: List[str] = []
    exported_count = 0
    skipped_alias_count = 0

    for rec in records:
        owner = _format_bind_owner(rec.name, zone.name)
        if rec.is_alias and rec.alias_target:
            skipped_alias_count += 1
            target_dns = rec.alias_target.get("dns_name", "")
            warn_msg = (
                f"Alias record {rec.name} ({rec.record_type}) -> {target_dns} "
                "cannot be represented in standard BIND format and was omitted."
            )
            warnings.append(warn_msg)
            lines.append(f"; WARNING: {warn_msg}")
            continue

        if rec.routing_policy != "SIMPLE":
            warn_msg = (
                f"Record {rec.name} ({rec.record_type}) uses Route 53 {rec.routing_policy} "
                f"routing policy (Set ID: {rec.set_identifier or '-'}); routing metadata is omitted in BIND."
            )
            warnings.append(warn_msg)
            lines.append(f"; WARNING: {warn_msg}")

        ttl_str = str(rec.ttl if rec.ttl is not None else 300)
        for val in rec.values or []:
            formatted_val = _format_bind_txt(val) if rec.record_type == "TXT" else val
            lines.append(f"{owner:<28} {ttl_str:<8} IN {rec.record_type:<6} {formatted_val}")
            exported_count += 1

    safe_name = zone.name.rstrip(".").replace("/", "_")
    return BindExportResponse(
        filename=f"{safe_name}.zone",
        content="\n".join(lines) + "\n",
        warnings=warnings,
        exported_record_count=exported_count,
        skipped_alias_count=skipped_alias_count,
    )


def import_zone_bind(
    db: Session,
    *,
    user: User,
    zone_id: str,
    zone_file_text: str,
    dry_run: bool = False,
) -> BindImportResponse:
    """Parse, validate, preview, and transactionally import a BIND zone file."""
    zone = _get_owned_zone_or_raise(db, user=user, zone_id=zone_id)

    directive_match = _DIRECTIVE_BLOCK_RE.search(zone_file_text)
    if directive_match:
        directive = directive_match.group(1).upper()
        return BindImportResponse(
            valid=False,
            dry_run=dry_run,
            imported_count=0,
            preview_records=[],
            warnings=[],
            errors=[f"Directive ${directive} is disabled for security and not supported."],
        )

    try:
        origin_name = dns.name.from_text(zone.name)
        parsed_zone = dns.zone.from_text(
            zone_file_text,
            origin=origin_name,
            relativize=False,
            check_origin=False,
            allow_include=False,
        )
    except (dns.exception.DNSException, ValueError, TypeError) as exc:
        return BindImportResponse(
            valid=False,
            dry_run=dry_run,
            imported_count=0,
            preview_records=[],
            warnings=[],
            errors=[f"Invalid BIND zone file syntax: {exc}"],
        )

    existing_records = (
        db.query(DnsRecord).filter(DnsRecord.hosted_zone_id == zone.id).all()
    )
    existing_by_key = {
        (r.name.lower(), r.record_type.upper(), (r.set_identifier or "")): r
        for r in existing_records
    }
    existing_types_by_name: dict[str, set[str]] = {}
    for r in existing_records:
        existing_types_by_name.setdefault(r.name.lower(), set()).add(r.record_type.upper())

    preview_records: List[BindImportPreviewRecord] = []
    warnings: List[str] = []
    errors: List[str] = []
    staged_entities: List[DnsRecord] = []
    seen_in_file: set[tuple[str, str]] = set()
    staged_types_by_name: dict[str, set[str]] = {}

    for node_name, node in parsed_zone.items():
        raw_fqdn = node_name.to_text()
        try:
            normalized_name = normalize_record_name(raw_fqdn, zone.name)
        except DomainValidationError as exc:
            errors.append(f"{raw_fqdn}: {exc.message}")
            continue

        for rdataset in node.rdatasets:
            rtype = dns.rdatatype.to_text(rdataset.rdtype).upper()
            if rtype == "SOA":
                warnings.append(
                    f"Skipped SOA record for {normalized_name}: Route 53 manages the zone SOA record automatically."
                )
                continue
            if rtype == "NS" and normalized_name == zone.name.lower():
                warnings.append(
                    f"Skipped apex NS record for {normalized_name}: Route 53 manages default apex NS records automatically."
                )
                continue
            if rtype not in ALLOWED_USER_RECORD_TYPES:
                errors.append(
                    f"{normalized_name} ({rtype}): Record type '{rtype}' is not supported."
                )
                continue

            raw_values = [rdata.to_text() for rdata in rdataset]
            ttl_val = int(rdataset.ttl) if rdataset.ttl is not None else 300

            try:
                validated_values, validated_ttl, _, _ = validate_record_payload(
                    record_name=normalized_name,
                    zone_name=zone.name,
                    record_type=rtype,
                    values=raw_values,
                    ttl=ttl_val,
                    routing_policy="SIMPLE",
                    is_alias=False,
                    alias_target=None,
                    set_identifier=None,
                )
            except DomainValidationError as exc:
                errors.append(f"{normalized_name} ({rtype}): {exc.message}")
                continue

            key = (normalized_name.lower(), rtype)
            if key in seen_in_file:
                errors.append(
                    f"Duplicate record set in zone file for {normalized_name} ({rtype})."
                )
                continue
            seen_in_file.add(key)

            if (normalized_name.lower(), rtype, "") in existing_by_key:
                errors.append(
                    f"Record {normalized_name} ({rtype}) already exists in hosted zone {zone.name}."
                )
                continue

            combined_types = (
                existing_types_by_name.get(normalized_name.lower(), set())
                | staged_types_by_name.get(normalized_name.lower(), set())
            )
            if rtype == "CNAME" and combined_types - {"CNAME"}:
                errors.append(
                    f"CNAME conflict: {normalized_name} already has non-CNAME records."
                )
                continue
            if rtype != "CNAME" and "CNAME" in combined_types:
                errors.append(
                    f"CNAME conflict: {normalized_name} already has a CNAME record."
                )
                continue
            staged_types_by_name.setdefault(normalized_name.lower(), set()).add(rtype)

            preview_records.append(
                BindImportPreviewRecord(
                    name=normalized_name,
                    record_type=rtype,
                    values=validated_values,
                    ttl=validated_ttl if validated_ttl is not None else 300,
                )
            )
            staged_entities.append(
                DnsRecord(
                    hosted_zone_id=zone.id,
                    name=normalized_name,
                    record_type=rtype,
                    values=validated_values,
                    ttl=validated_ttl if validated_ttl is not None else 300,
                    routing_policy="SIMPLE",
                    is_alias=False,
                    alias_target=None,
                    set_identifier=None,
                    health_check_id=None,
                    routing_config=None,
                    is_system_record=False,
                )
            )

    if not preview_records and not errors:
        errors.append("No importable user DNS records were found in the zone file.")

    is_valid = len(errors) == 0 and len(preview_records) > 0
    if dry_run:
        return BindImportResponse(
            valid=is_valid,
            dry_run=True,
            imported_count=0,
            preview_records=preview_records,
            warnings=warnings,
            errors=errors,
        )

    if not is_valid:
        raise DomainValidationError(
            "; ".join(errors),
            code="BIND_IMPORT_INVALID",
        )

    try:
        db.add_all(staged_entities)
        db.commit()
    except Exception:
        db.rollback()
        raise

    return BindImportResponse(
        valid=True,
        dry_run=False,
        imported_count=len(staged_entities),
        preview_records=preview_records,
        warnings=warnings,
        errors=[],
    )
