from datetime import datetime, timezone
from typing import Any, Dict, List
import uuid

from sqlalchemy import Boolean, DateTime, ForeignKey, Index, Integer, JSON, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


class DnsRecord(Base):
    """Route 53 Resource Record Set entity."""

    __tablename__ = "dns_records"
    __table_args__ = (
        Index("ix_dns_records_zone_name_type", "hosted_zone_id", "name", "record_type"),
    )

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    hosted_zone_id: Mapped[str] = mapped_column(
        String(32),
        ForeignKey("hosted_zones.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    name: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    record_type: Mapped[str] = mapped_column(String(16), index=True, nullable=False)
    values: Mapped[List[str]] = mapped_column(JSON, nullable=False, default=list)
    ttl: Mapped[int | None] = mapped_column(Integer, nullable=True, default=300)
    routing_policy: Mapped[str] = mapped_column(String(32), nullable=False, default="SIMPLE")
    is_alias: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    alias_target: Mapped[Dict[str, Any] | None] = mapped_column(JSON, nullable=True)
    set_identifier: Mapped[str | None] = mapped_column(String(128), nullable=True)
    health_check_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    routing_config: Mapped[Dict[str, Any] | None] = mapped_column(JSON, nullable=True)
    is_system_record: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=_utc_now, nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=_utc_now, onupdate=_utc_now, nullable=False
    )

    hosted_zone = relationship("HostedZone", back_populates="records")


Index(
    "uq_dns_records_identity",
    DnsRecord.hosted_zone_id,
    DnsRecord.name,
    DnsRecord.record_type,
    func.coalesce(DnsRecord.set_identifier, ""),
    unique=True,
)
