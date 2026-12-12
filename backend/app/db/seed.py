from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.db.init_db import init_db
from app.db.session import SessionLocal
from app.models.dns_record import DnsRecord
from app.models.hosted_zone import HostedZone
from app.models.user import User
from app.models.user_preference import UserPreference
from app.schemas.dns_record import AliasTarget, DnsRecordCreate
from app.schemas.hosted_zone import HostedZoneCreate
from app.services import dns_record_service, hosted_zone_service

DEMO_USERNAME = "demo-admin"
DEMO_EMAIL = "demo@example.com"
DEMO_PASSWORD = "Demo@12345"


def _ensure_record(
    db: Session,
    *,
    user: User,
    zone_id: str,
    zone_name: str,
    payload: DnsRecordCreate,
) -> bool:
    """Create a sample DNS record if an identical record set does not already exist."""
    from app.services.dns_validation import normalize_record_name

    fqdn = normalize_record_name(payload.name, zone_name)
    exists = (
        db.query(DnsRecord.id)
        .filter(
            DnsRecord.hosted_zone_id == zone_id,
            DnsRecord.name == fqdn,
            DnsRecord.record_type == payload.record_type,
            func.coalesce(DnsRecord.set_identifier, "") == (payload.set_identifier or ""),
        )
        .first()
    )
    if exists:
        return False
    dns_record_service.create_record(db, user=user, zone_id=zone_id, payload=payload)
    return True


def seed_database(db: Session) -> dict[str, int | str]:
    """Idempotently seed the demo IAM user, sample hosted zones, and DNS records."""
    user = db.query(User).filter(User.username == DEMO_USERNAME).first()
    if not user:
        user = User(
            username=DEMO_USERNAME,
            email=DEMO_EMAIL,
            password_hash=hash_password(DEMO_PASSWORD),
        )
        db.add(user)
        db.flush()
        db.add(UserPreference(user_id=user.id, theme_mode="light", table_page_size=25))
        db.commit()
        db.refresh(user)

    sample_zones: list[tuple[HostedZoneCreate, list[DnsRecordCreate]]] = [
        (
            HostedZoneCreate(
                name="example.com",
                zone_type="PUBLIC",
                description="Primary public production domain",
            ),
            [
                DnsRecordCreate(
                    name="@",
                    record_type="A",
                    values=["93.184.216.34", "93.184.216.35"],
                    ttl=300,
                ),
                DnsRecordCreate(
                    name="@",
                    record_type="AAAA",
                    values=["2606:2800:220:1:248:1893:25c8:1946"],
                    ttl=300,
                ),
                DnsRecordCreate(
                    name="www",
                    record_type="CNAME",
                    values=["example.com."],
                    ttl=300,
                ),
                DnsRecordCreate(
                    name="@",
                    record_type="MX",
                    values=["10 mail1.example.com.", "20 mail2.example.com."],
                    ttl=3600,
                ),
                DnsRecordCreate(
                    name="@",
                    record_type="TXT",
                    values=['"v=spf1 include:_spf.example.com ~all"'],
                    ttl=3600,
                ),
                DnsRecordCreate(
                    name="_sip._tcp",
                    record_type="SRV",
                    values=["10 5 5060 sipserver.example.com."],
                    ttl=300,
                ),
                DnsRecordCreate(
                    name="@",
                    record_type="CAA",
                    values=['0 issue "amazon.com"', '0 iodef "mailto:security@example.com"'],
                    ttl=3600,
                ),
                DnsRecordCreate(
                    name="cdn",
                    record_type="A",
                    is_alias=True,
                    ttl=None,
                    alias_target=AliasTarget(
                        hosted_zone_id="Z2FDTNDATAQYW2",
                        dns_name="d111111abcdef8.cloudfront.net.",
                        evaluate_target_health=False,
                    ),
                ),
            ],
        ),
        (
            HostedZoneCreate(
                name="corp.internal",
                zone_type="PRIVATE",
                description="Internal VPC service discovery zone",
                vpc_id="vpc-0a1b2c3d4e5f67890",
                vpc_region="us-east-1",
            ),
            [
                DnsRecordCreate(
                    name="db.primary",
                    record_type="A",
                    values=["10.0.12.45"],
                    ttl=60,
                ),
                DnsRecordCreate(
                    name="cache",
                    record_type="A",
                    values=["10.0.14.80"],
                    ttl=60,
                    routing_policy="WEIGHTED",
                    set_identifier="cache-az1",
                ),
                DnsRecordCreate(
                    name="cache",
                    record_type="A",
                    values=["10.0.15.80"],
                    ttl=60,
                    routing_policy="WEIGHTED",
                    set_identifier="cache-az2",
                ),
                DnsRecordCreate(
                    name="45.12.0.10",
                    record_type="PTR",
                    values=["db.primary.corp.internal."],
                    ttl=300,
                ),
            ],
        ),
        (
            HostedZoneCreate(
                name="api-service.dev",
                zone_type="PUBLIC",
                description="Developer sandbox and staging APIs",
            ),
            [
                DnsRecordCreate(
                    name="v1",
                    record_type="A",
                    values=["198.51.100.24"],
                    ttl=120,
                ),
                DnsRecordCreate(
                    name="docs",
                    record_type="CNAME",
                    values=["v1.api-service.dev."],
                    ttl=300,
                ),
                DnsRecordCreate(
                    name="_dmarc",
                    record_type="TXT",
                    values=['"v=DMARC1; p=quarantine; rua=mailto:dmarc@api-service.dev"'],
                    ttl=3600,
                ),
            ],
        ),
    ]

    zones_created = 0
    records_created = 0

    for zone_payload, records in sample_zones:
        fqdn_zone = f"{zone_payload.name.rstrip('.').lower()}."
        existing_zone = (
            db.query(HostedZone)
            .filter(
                HostedZone.user_id == user.id,
                HostedZone.name == fqdn_zone,
                HostedZone.zone_type == zone_payload.zone_type,
            )
            .first()
        )
        if not existing_zone:
            created = hosted_zone_service.create_hosted_zone(
                db, user=user, payload=zone_payload
            )
            zone_id = created.id
            zone_name = created.name
            zones_created += 1
        else:
            zone_id = existing_zone.id
            zone_name = existing_zone.name

        for record_payload in records:
            if _ensure_record(
                db,
                user=user,
                zone_id=zone_id,
                zone_name=zone_name,
                payload=record_payload,
            ):
                records_created += 1

    return {
        "username": DEMO_USERNAME,
        "zones_created": zones_created,
        "records_created": records_created,
    }


def main() -> None:
    """CLI entrypoint for idempotent database seeding."""
    init_db()
    with SessionLocal() as db:
        summary = seed_database(db)
        print(f"Seed complete: {summary}")


if __name__ == "__main__":
    main()
