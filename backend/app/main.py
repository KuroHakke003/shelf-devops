import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from prometheus_fastapi_instrumentator import Instrumentator

from app.config import get_settings
from app.database import engine, ensure_schema
from app.routers import books, health

settings = get_settings()
logging.basicConfig(
    level=settings.log_level.upper(),
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)


@asynccontextmanager
async def lifespan(_: FastAPI):
    # Best effort: if Postgres isn't up yet the app still starts, /health/ready
    # returns 503, and the schema is created on the first successful check.
    ensure_schema()
    yield
    engine.dispose()


app = FastAPI(
    title="Shelf API",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(books.router)

# Prometheus metrics at /metrics (request counts, latency histograms, in-progress).
Instrumentator(
    excluded_handlers=["/metrics", "/health/alive", "/health/ready"],
).instrument(app).expose(app, include_in_schema=False)
