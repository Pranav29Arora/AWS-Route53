from datetime import datetime, timezone
from typing import List

from sqlalchemy import DateTime, ForeignKey, Index, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


class HostedZone(Base):
    """Route 53 Hosted Zone entity."""

    __tablename__ = "hosted_zones"
    __table_args__ = (
        Index("ix_hosted_zones_user_name", "user_id", "name"),
        Index("ix_hosted_zones_user_type", "user_id", "zone_type"),
    )

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    name: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    zone_type: Mapped[str] = mapped_column(String(16), nullable=False, default="PUBLIC")
    caller_reference: Mapped[str] = mapped_column(String(128), unique=True, nullable=False)
    vpc_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    vpc_region: Mapped[str | None] = mapped_column(String(32), nullable=True)
    name_servers: Mapped[List[str]] = mapped_column(JSON, nullable=False, default=list)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=_utc_now, nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=_utc_now, onupdate=_utc_now, nullable=False
    )

    user = relationship("User", back_populates="hosted_zones")
    records = relationship(
        "DnsRecord", back_populates="hosted_zone", cascade="all, delete-orphan"
    )
