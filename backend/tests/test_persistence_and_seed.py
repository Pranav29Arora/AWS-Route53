from collections.abc import Generator
from pathlib import Path

from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session, sessionmaker

from app.db.migrations import run_migrations
from app.db.seed import DEMO_EMAIL, DEMO_PASSWORD, seed_database
from app.db.session import get_db
from app.main import create_app


def test_sqlite_persistence_across_app_restarts(tmp_path: Path) -> None:
    """Ensure HttpOnly session cookies, zones, and records persist across app restarts."""
    db_file = tmp_path / "persist_test.db"

    def make_engine() -> Engine:
        eng = create_engine(
            f"sqlite:///{db_file}",
            connect_args={"check_same_thread": False},
            future=True,
        )

        @event.listens_for(Engine, "connect")
        def _fk(conn: object, _rec: object) -> None:
            cur = getattr(conn, "cursor", None)
            if callable(cur):
                c = cur()
                c.execute("PRAGMA foreign_keys=ON")
                c.close()

        return eng

    # First lifecycle: migrate, register, login via cookie, create zone + record
    eng1 = make_engine()
    run_migrations(eng1)
    Session1 = sessionmaker(autocommit=False, autoflush=False, bind=eng1)
    app1 = create_app(run_startup_tasks=False)

    def override1() -> Generator[Session, None, None]:
        s = Session1()
        try:
            yield s
        finally:
            s.close()

    app1.dependency_overrides[get_db] = override1
    with TestClient(app1) as c1:
        assert (
            c1.post(
                "/api/auth/register",
                json={"username": "persist", "email": "p@example.com", "password": "Password123!"},
            ).status_code
            == 201
        )
        login = c1.post(
            "/api/auth/login",
            json={"email": "p@example.com", "password": "Password123!"},
        )
        assert login.status_code == 200
        session_cookie = c1.cookies.get("r53_session")
        assert session_cookie
        zone = c1.post(
            "/api/hosted-zones",
            json={"name": "persist.dev", "zone_type": "PUBLIC"},
        )
        assert zone.status_code == 201
        zone_id = zone.json()["id"]
        rec = c1.post(
            f"/api/hosted-zones/{zone_id}/records",
            json={"name": "app", "record_type": "A", "values": ["203.0.113.5"], "ttl": 300},
        )
        assert rec.status_code == 201
    eng1.dispose()

    # Second lifecycle: brand new engine and FastAPI instance reading same SQLite file & cookie
    eng2 = make_engine()
    run_migrations(eng2)
    Session2 = sessionmaker(autocommit=False, autoflush=False, bind=eng2)
    app2 = create_app(run_startup_tasks=False)

    def override2() -> Generator[Session, None, None]:
        s = Session2()
        try:
            yield s
        finally:
            s.close()

    app2.dependency_overrides[get_db] = override2
    with TestClient(app2) as c2:
        c2.cookies.set("r53_session", session_cookie)
        me = c2.get("/api/auth/me")
        assert me.status_code == 200
        assert me.json()["user"]["email"] == "p@example.com"

        zones = c2.get("/api/hosted-zones")
        assert zones.status_code == 200
        assert zones.json()["total"] == 1
        assert zones.json()["items"][0]["name"] == "persist.dev."
        assert zones.json()["items"][0]["record_count"] == 3
    eng2.dispose()


def test_seed_script_is_idempotent(db_session: Session, client: TestClient) -> None:
    """Ensure running seed_database multiple times creates data once without duplicates."""
    first = seed_database(db_session)
    assert first["zones_created"] == 3
    assert first["records_created"] > 0

    second = seed_database(db_session)
    assert second["zones_created"] == 0
    assert second["records_created"] == 0

    login = client.post(
        "/api/auth/login",
        json={"email": DEMO_EMAIL, "password": DEMO_PASSWORD},
    )
    assert login.status_code == 200
    zones = client.get("/api/hosted-zones")
    assert zones.status_code == 200
    assert zones.json()["total"] == 3


def test_zone_deletion_leaves_no_orphans(db_session: Session, auth_client: TestClient) -> None:
    from sqlalchemy import text

    from app.models.dns_record import DnsRecord

    assert db_session.scalar(text("PRAGMA foreign_keys")) == 1
    zone_id = auth_client.post("/api/hosted-zones", json={"name": "cleanup.test"}).json()["id"]
    records = db_session.query(DnsRecord).filter_by(hosted_zone_id=zone_id)
    assert records.count() == 2
    db_session.rollback()
    assert auth_client.delete(f"/api/hosted-zones/{zone_id}").status_code == 204
    assert records.count() == 0
    assert db_session.execute(text("PRAGMA foreign_key_check")).all() == []
