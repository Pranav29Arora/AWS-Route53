from collections.abc import Generator
from pathlib import Path

from sqlalchemy import create_engine, event
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import BACKEND_DIR, get_settings

settings = get_settings()


def _resolve_sqlite_url(database_url: str) -> str:
    """Ensure relative SQLite paths resolve relative to backend/ and parent directory exists."""
    if database_url.startswith("sqlite:///./"):
        rel_path = database_url.removeprefix("sqlite:///./")
        abs_path = (BACKEND_DIR / rel_path).resolve()
        abs_path.parent.mkdir(parents=True, exist_ok=True)
        return f"sqlite:///{abs_path}"
    if database_url.startswith("sqlite:///") and database_url != "sqlite:///:memory:":
        file_path = Path(database_url.removeprefix("sqlite:///"))
        file_path.parent.mkdir(parents=True, exist_ok=True)
    return database_url


RESOLVED_DATABASE_URL = _resolve_sqlite_url(settings.database_url)

connect_args = (
    {"check_same_thread": False} if RESOLVED_DATABASE_URL.startswith("sqlite") else {}
)

engine = create_engine(
    RESOLVED_DATABASE_URL,
    connect_args=connect_args,
    future=True,
)


@event.listens_for(Engine, "connect")
def _set_sqlite_pragma(dbapi_connection: object, _connection_record: object) -> None:
    """Enable SQLite foreign key enforcement per connection."""
    cursor = getattr(dbapi_connection, "cursor", None)
    if callable(cursor):
        cur = cursor()
        cur.execute("PRAGMA foreign_keys=ON")
        cur.close()


SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine, class_=Session)


def get_db() -> Generator[Session, None, None]:
    """Yield a transactional SQLAlchemy database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
