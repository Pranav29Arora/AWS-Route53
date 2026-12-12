from app.db.migrations import run_migrations
from app.db.session import engine


def init_db() -> None:
    """Initialize and migrate the SQLite database schema."""
    run_migrations(engine)
