import logging
import threading
from collections.abc import Iterator

from sqlalchemy import create_engine
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.config import get_settings

logger = logging.getLogger(__name__)


class Base(DeclarativeBase):
    pass


# create_engine is lazy: nothing connects until the first query, so the app
# can start (and answer /health/alive) even when Postgres is down.
engine = create_engine(
    get_settings().sqlalchemy_url,
    pool_pre_ping=True,
    pool_size=5,
    max_overflow=5,
    connect_args={"connect_timeout": 3},
)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)

_schema_ready = False
_schema_lock = threading.Lock()


def get_db() -> Iterator[Session]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def ensure_schema() -> bool:
    """Create tables if they don't exist yet. Safe to call repeatedly."""
    global _schema_ready
    if _schema_ready:
        return True
    with _schema_lock:
        if _schema_ready:
            return True
        from app import models  # noqa: F401  (registers tables on Base.metadata)

        try:
            Base.metadata.create_all(bind=engine)
        except SQLAlchemyError:
            logger.warning("Could not create schema (database not ready?)", exc_info=True)
            return False
        _schema_ready = True
        return True
