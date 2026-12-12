from collections.abc import Callable
from dataclasses import dataclass

from sqlalchemy import inspect, text
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session

from app.db.base import Base
from app.models import (  # noqa: F401
    DnsRecord,
    HostedZone,
    SchemaMigration,
    User,
    UserPreference,
    UserSession,
)


@dataclass(frozen=True)
class MigrationStep:
    version: str
    description: str
    upgrade: Callable[[Session], None]


def _ensure_initial_tables(db: Session) -> None:
    """Create any missing tables and functional indexes defined on ORM metadata."""
    bind = db.get_bind()
    Base.metadata.create_all(bind=bind)


def _ensure_legacy_phase1_upgrade(db: Session) -> None:
    """Safety check for any missing columns on existing SQLite tables."""
    bind = db.get_bind()
    inspector = inspect(bind)
    if "hosted_zones" in inspector.get_table_names():
        columns = {col["name"] for col in inspector.get_columns("hosted_zones")}
        if "vpc_id" not in columns:
            db.execute(text("ALTER TABLE hosted_zones ADD COLUMN vpc_id VARCHAR(64)"))
        if "vpc_region" not in columns:
            db.execute(text("ALTER TABLE hosted_zones ADD COLUMN vpc_region VARCHAR(32)"))


def _ensure_record_health_check_and_routing_config(db: Session) -> None:
    """Add optional health_check_id and routing_config columns to dns_records."""
    bind = db.get_bind()
    inspector = inspect(bind)
    if "dns_records" in inspector.get_table_names():
        columns = {col["name"] for col in inspector.get_columns("dns_records")}
        if "health_check_id" not in columns:
            db.execute(text("ALTER TABLE dns_records ADD COLUMN health_check_id VARCHAR(64)"))
        if "routing_config" not in columns:
            db.execute(text("ALTER TABLE dns_records ADD COLUMN routing_config TEXT"))


MIGRATIONS: list[MigrationStep] = [
    MigrationStep(
        version="0001_initial_schema",
        description="Create users, sessions, hosted_zones, dns_records, and preferences tables",
        upgrade=_ensure_initial_tables,
    ),
    MigrationStep(
        version="0002_hosted_zone_vpc_columns",
        description="Ensure vpc_id and vpc_region columns exist on hosted_zones",
        upgrade=_ensure_legacy_phase1_upgrade,
    ),
    MigrationStep(
        version="0003_record_health_check_and_routing_config",
        description="Add health_check_id and routing_config columns to dns_records",
        upgrade=_ensure_record_health_check_and_routing_config,
    ),
]


def run_migrations(target_engine: Engine) -> list[str]:
    """Apply pending schema migrations idempotently inside a transaction."""
    Base.metadata.create_all(bind=target_engine)
    applied_now: list[str] = []

    with Session(target_engine) as db:
        existing_versions = {
            row[0] for row in db.query(SchemaMigration.version).all()
        }
        for step in MIGRATIONS:
            if step.version in existing_versions:
                continue
            step.upgrade(db)
            db.add(
                SchemaMigration(
                    version=step.version,
                    description=step.description,
                )
            )
            applied_now.append(step.version)
        db.commit()

    return applied_now
