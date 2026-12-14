import os
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app import models  # noqa: F401
from app.database import Base, get_db
from app.main import app


@pytest.fixture()
def client():
    database_url = os.environ.get("TEST_DATABASE_URL")

    if not database_url:
        pytest.fail("TEST_DATABASE_URL environment variable is not set")

    engine = create_engine(
        database_url,
        pool_pre_ping=True,
    )

    try:
        Base.metadata.drop_all(bind=engine)
        Base.metadata.create_all(bind=engine)

        TestingSession = sessionmaker(
            bind=engine,
            autoflush=False,
            expire_on_commit=False,
        )

        def override_get_db():
            db = TestingSession()
            try:
                yield db
            finally:
                db.close()

        app.dependency_overrides[get_db] = override_get_db

        yield TestClient(app)

    finally:
        app.dependency_overrides.clear()
        Base.metadata.drop_all(bind=engine)
        engine.dispose()
