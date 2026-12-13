import ipaddress
import re
from typing import Any, Dict, List

from app.core.exceptions import DomainValidationError

ALLOWED_USER_RECORD_TYPES = {"A", "AAAA", "CNAME", "TXT", "MX", "NS", "PTR", "SRV", "CAA"}
ALL_RECORD_TYPES = ALLOWED_USER_RECORD_TYPES | {"SOA"}
ROUTING_POLICIES = {
    "SIMPLE",
    "WEIGHTED",
    "LATENCY",
    "FAILOVER",
    "GEOLOCATION",
    "IP_BASED",
    "MULTIVALUE",
}

_HOSTNAME_LABEL_RE = re.compile(r"^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$")
_TARGET_LABEL_RE = re.compile(r"^[a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9_])?$")
_RECORD_LABEL_RE = re.compile(r"^(?:\*|[a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9_])?)$")
_CAA_RE = re.compile(r'^(\d{1,3})\s+(issue|issuewild|iodef)\s+"?([^"\s][^"]*)"?$')


def normalize_domain_name(raw_domain: str) -> str:
    """Validate and normalize a hosted zone domain name to lowercase FQDN with trailing dot."""
    cleaned = raw_domain.strip().lower()
    if not cleaned:
        raise DomainValidationError("Domain name is required.", code="INVALID_DOMAIN")

    bare = cleaned[:-1] if cleaned.endswith(".") else cleaned
    if not bare or len(bare) > 253 or ".." in bare or "." not in bare:
        raise DomainValidationError(
            f"Invalid hosted zone domain name '{raw_domain}'. Expected a valid domain such as 'example.com'.",
            code="INVALID_DOMAIN",
        )

    labels = bare.split(".")
    if any(not _HOSTNAME_LABEL_RE.match(label) for label in labels):
        raise DomainValidationError(
            f"Invalid domain label in '{raw_domain}'. Labels must be 1-63 alphanumeric or hyphen characters.",
            code="INVALID_DOMAIN",
        )
    return f"{bare}."


def _validate_fqdn_target(raw_value: str, field_label: str = "hostname") -> str:
    """Validate a hostname/FQDN target (like CNAME, NS, PTR, MX target) and return normalized string."""
    cleaned = raw_value.strip().lower()
    if not cleaned:
        raise DomainValidationError(f"Empty {field_label} value is not allowed.")
    bare = cleaned[:-1] if cleaned.endswith(".") else cleaned
    if not bare or len(bare) > 253 or ".." in bare:
        raise DomainValidationError(f"Invalid {field_label} '{raw_value}'.")
    labels = bare.split(".")
    if any(not _TARGET_LABEL_RE.match(label) for label in labels):
        raise DomainValidationError(f"Invalid {field_label} '{raw_value}'.")
    return cleaned


def normalize_record_name(raw_name: str, zone_name: str) -> str:
    """Normalize a DNS record name against its parent hosted zone FQDN."""
    zone_bare = zone_name.rstrip(".").lower()
    cleaned = raw_name.strip().lower()

    if cleaned in ("", "@", zone_bare, zone_name.lower()):
        return zone_name.lower()

    candidate_bare = cleaned[:-1] if cleaned.endswith(".") else cleaned

    if candidate_bare.endswith(f".{zone_bare}"):
        fqdn_bare = candidate_bare
    elif cleaned.endswith("."):
        raise DomainValidationError(
            f"Record name '{raw_name}' is outside hosted zone '{zone_name}'.",
            code="INVALID_RECORD_NAME",
        )
    else:
        fqdn_bare = f"{candidate_bare}.{zone_bare}"

    if len(fqdn_bare) > 253 or ".." in fqdn_bare:
        raise DomainValidationError(
            f"Record name '{raw_name}' exceeds DNS length or syntax limits.",
            code="INVALID_RECORD_NAME",
        )

    labels = fqdn_bare.split(".")
    for idx, label in enumerate(labels):
        if label == "*" and idx != 0:
            raise DomainValidationError(
                "Wildcard '*' is only allowed as the leftmost label of a record name.",
                code="INVALID_RECORD_NAME",
            )
        if not _RECORD_LABEL_RE.match(label):
            raise DomainValidationError(
                f"Invalid label '{label}' in record name '{raw_name}'.",
                code="INVALID_RECORD_NAME",
            )

    return f"{fqdn_bare}."


def validate_record_payload(
    *,
    record_name: str,
    zone_name: str,
    record_type: str,
    values: List[str],
    ttl: int | None,
    routing_policy: str,
    is_alias: bool,
    alias_target: Dict[str, Any] | None,
    set_identifier: str | None,
) -> tuple[List[str], int | None, Dict[str, Any] | None, str | None]:
    """Validate DNS record attributes and type-specific value formats."""
    if record_type not in ALL_RECORD_TYPES:
        raise DomainValidationError(f"Unsupported record type '{record_type}'.")

    if routing_policy not in ROUTING_POLICIES:
        raise DomainValidationError(f"Unsupported routing policy '{routing_policy}'.")

    cleaned_set_id = set_identifier.strip() if set_identifier else None
    if routing_policy == "SIMPLE" and cleaned_set_id:
        raise DomainValidationError(
            "Set identifier cannot be specified when routing policy is SIMPLE.",
            code="INVALID_ROUTING_CONFIG",
        )
    if routing_policy != "SIMPLE" and not cleaned_set_id:
        raise DomainValidationError(
            f"Set identifier is required when routing policy is {routing_policy}.",
            code="INVALID_ROUTING_CONFIG",
        )

    if record_type == "CNAME" and record_name == zone_name:
        raise DomainValidationError(
            "CNAME records cannot be created at the zone apex.",
            code="CNAME_AT_APEX",
        )

    if is_alias:
        if record_type not in {"A", "AAAA", "CNAME"}:
            raise DomainValidationError(f"{record_type} records cannot be Alias records.")
        if not alias_target:
            raise DomainValidationError("Alias target is required when is_alias is true.")
        dns_name = str(alias_target.get("dns_name", "")).strip()
        target_zone_id = str(alias_target.get("hosted_zone_id", "")).strip()
        if not dns_name or not target_zone_id:
            raise DomainValidationError(
                "Alias target must include hosted_zone_id and dns_name."
            )
        normalized_alias = {
            "hosted_zone_id": target_zone_id,
            "dns_name": _validate_fqdn_target(dns_name, "alias dns_name"),
            "evaluate_target_health": bool(alias_target.get("evaluate_target_health", False)),
        }
        return [], None, normalized_alias, cleaned_set_id

    if ttl is None or ttl < 0 or ttl > 2_147_483_647:
        raise DomainValidationError(
            "TTL must be an integer between 0 and 2147483647 for non-alias records.",
            code="INVALID_TTL",
        )

    cleaned_values = [v.strip() for v in values if v is not None and v.strip()]
    if not cleaned_values:
        raise DomainValidationError(
            "At least one record value is required for non-alias records.",
            code="EMPTY_RECORD_VALUES",
        )

    validated_values = _validate_values_for_type(record_type, cleaned_values)
    return validated_values, ttl, None, cleaned_set_id


def _validate_values_for_type(record_type: str, values: List[str]) -> List[str]:
    """Validate and normalize record values according to DNS record type."""
    normalized: List[str] = []

    if record_type == "A":
        for val in values:
            try:
                ip = ipaddress.IPv4Address(val)
            except ipaddress.AddressValueError as exc:
                raise DomainValidationError(f"Invalid IPv4 address for A record: '{val}'.") from exc
            normalized.append(str(ip))

    elif record_type == "AAAA":
        for val in values:
            try:
                if "%" in val:
                    raise ipaddress.AddressValueError(val)
                ip = ipaddress.IPv6Address(val)
            except ipaddress.AddressValueError as exc:
                raise DomainValidationError(
                    f"Invalid IPv6 address for AAAA record: '{val}'."
                ) from exc
            normalized.append(str(ip))

    elif record_type == "CNAME":
        if len(values) != 1:
            raise DomainValidationError("CNAME record must contain exactly one target hostname.")
        normalized.append(_validate_fqdn_target(values[0], "CNAME target"))

    elif record_type in ("NS", "PTR"):
        for val in values:
            normalized.append(_validate_fqdn_target(val, f"{record_type} target"))

    elif record_type == "MX":
        for val in values:
            parts = val.split()
            if len(parts) != 2 or not re.fullmatch(r"[0-9]+", parts[0]):
                raise DomainValidationError(
                    f"Invalid MX value '{val}'. Expected format: '<priority> <mail-server>' (e.g. '10 mail.example.com')."
                )
            try:
                priority = int(parts[0])
            except ValueError as exc:
                raise DomainValidationError(f"Invalid MX priority in '{val}'.") from exc
            if not (0 <= priority <= 65535):
                raise DomainValidationError(f"MX priority must be 0..65535 in '{val}'.")
            host = _validate_fqdn_target(parts[1], "MX host")
            normalized.append(f"{priority} {host}")

    elif record_type == "TXT":
        for val in values:
            if len(val) > 4096:
                raise DomainValidationError("TXT record value exceeds 4096 characters.")
            normalized.append(val)

    elif record_type == "SRV":
        for val in values:
            parts = val.split()
            if len(parts) != 4 or not all(re.fullmatch(r"[0-9]+", n) for n in parts[:3]):
                raise DomainValidationError(
                    f"Invalid SRV value '{val}'. Expected format: '<priority> <weight> <port> <target>'."
                )
            try:
                priority, weight, port = int(parts[0]), int(parts[1]), int(parts[2])
            except ValueError as exc:
                raise DomainValidationError(
                    f"SRV priority, weight, and port must be integers in '{val}'."
                ) from exc
            if not (0 <= priority <= 65535 and 0 <= weight <= 65535 and 0 <= port <= 65535):
                raise DomainValidationError(
                    f"SRV priority, weight, and port must be 0..65535 in '{val}'."
                )
            target = "." if parts[3] == "." else _validate_fqdn_target(parts[3], "SRV target")
            normalized.append(f"{priority} {weight} {port} {target}")

    elif record_type == "CAA":
        for val in values:
            match = _CAA_RE.match(val)
            if not match or val.count('"') == 1:
                raise DomainValidationError(
                    f"Invalid CAA value '{val}'. Expected format: '<flags> <issue|issuewild|iodef> \"<value>\"'."
                )
            flags = int(match.group(1))
            if not (0 <= flags <= 255):
                raise DomainValidationError(f"CAA flags must be 0..255 in '{val}'.")
            tag = match.group(2)
            issuer = match.group(3).strip()
            normalized.append(f'{flags} {tag} "{issuer}"')

    elif record_type == "SOA":
        if len(values) != 1:
            raise DomainValidationError("SOA record must contain exactly one value.")
        parts = values[0].split()
        if len(parts) != 7:
            raise DomainValidationError(
                "Invalid SOA value. Expected '<mname> <rname> <serial> <refresh> <retry> <expire> <minimum>'."
            )
        mname = _validate_fqdn_target(parts[0], "SOA primary NS")
        rname = _validate_fqdn_target(parts[1], "SOA hostmaster")
        try:
            nums = [int(p) for p in parts[2:]]
        except ValueError as exc:
            raise DomainValidationError("SOA timing/serial fields must be integers.") from exc
        if any(n < 0 for n in nums):
            raise DomainValidationError("SOA timing/serial fields must be non-negative.")
        normalized.append(f"{mname} {rname} {' '.join(str(n) for n in nums)}")

    return normalized
