from collections.abc import Generator
from pathlib import Path

from fastapi.testclient import TestClient
import pytest
from sqlalchemy import create_engine, event
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session, sessionmaker

from app.db.migrations import run_migrations
from app.db.session import get_db
from app.main import create_app


@pytest.fixture
def temp_db_path(tmp_path: Path) -> Path:
    """Provide an isolated temporary SQLite file path per test."""
    return tmp_path / "test_route53.db"


@pytest.fixture
def db_engine(temp_db_path: Path) -> Generator[Engine, None, None]:
    """Create an isolated file-backed SQLite engine with foreign keys and migrations."""
    engine = create_engine(
        f"sqlite:///{temp_db_path}",
        connect_args={"check_same_thread": False},
        future=True,
    )

    @event.listens_for(Engine, "connect")
    def _enable_fk(dbapi_connection: object, _record: object) -> None:
        cursor = getattr(dbapi_connection, "cursor", None)
        if callable(cursor):
            cur = cursor()
            cur.execute("PRAGMA foreign_keys=ON")
            cur.close()

    run_migrations(engine)
    try:
        yield engine
    finally:
        engine.dispose()


@pytest.fixture
def db_session(db_engine: Engine) -> Generator[Session, None, None]:
    """Provide a SQLAlchemy session bound to the temporary SQLite engine."""
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=db_engine)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture
def client(db_engine: Engine) -> Generator[TestClient, None, None]:
    """Provide a TestClient wired to the isolated temporary SQLite database."""
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=db_engine)
    app = create_app(run_startup_tasks=False)

    def _override_get_db() -> Generator[Session, None, None]:
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = _override_get_db
    with TestClient(app) as test_client:
        yield test_client


def create_authenticated_client(db_engine: Engine, username: str, email: str) -> TestClient:
    """Helper to create a distinct TestClient logged in as a registered user."""
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=db_engine)
    app = create_app(run_startup_tasks=False)

    def _override_get_db() -> Generator[Session, None, None]:
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = _override_get_db
    c = TestClient(app)
    reg = c.post(
        "/api/auth/register",
        json={"username": username, "email": email, "password": "Password123!"},
    )
    assert reg.status_code == 201, reg.text
    login = c.post(
        "/api/auth/login",
        json={"username": username, "password": "Password123!"},
    )
    assert login.status_code == 200, login.text
    return c


@pytest.fixture
def auth_client(db_engine: Engine) -> Generator[TestClient, None, None]:
    """Primary authenticated user client."""
    with create_authenticated_client(db_engine, "alice", "alice@example.com") as c:
        yield c


@pytest.fixture
def other_auth_client(db_engine: Engine) -> Generator[TestClient, None, None]:
    """Secondary authenticated user client for access-control verification."""
    with create_authenticated_client(db_engine, "bob", "bob@example.com") as c:
        yield c
