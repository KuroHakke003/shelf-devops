import logging

from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.database import engine, ensure_schema

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/health", tags=["health"])


def database_ok() -> bool:
    """True when Postgres answers and the schema exists."""
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
    except SQLAlchemyError:
        logger.warning("Readiness check: database unreachable")
        return False
    return ensure_schema()


@router.get("/alive", summary="Liveness probe")
def alive():
    """The process is up and serving requests. Never touches the database."""
    return {"status": "alive"}


@router.get(
    "/ready",
    summary="Readiness probe",
    responses={503: {"description": "Database is not reachable"}},
)
def ready(db_up: bool = Depends(database_ok)):
    """200 when the app can serve traffic (database reachable), otherwise 503."""
    if not db_up:
        return JSONResponse(
            status_code=503,
            content={"status": "unavailable", "detail": "database not reachable"},
        )
    return {"status": "ready"}
