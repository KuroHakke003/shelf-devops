## GitHub Actions — Docker Image Smoke Testing with PostgreSQL

### Problem

The GitHub Actions `smoke-test` job failed when trying to check the backend's `/health/alive` endpoint.

Both Docker images were successfully pulled from GHCR, but the backend container stopped before Uvicorn could start.

### Root Cause

The backend Docker entrypoint runs database migrations before starting the application:

```bash
#!/bin/sh
set -e

echo "Running database migrations..."
alembic upgrade head

echo "Starting application..."
exec uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Because `set -e` is enabled, a failed migration immediately terminates the entrypoint.

The original CI smoke test started the backend without PostgreSQL or a `DATABASE_URL` environment variable.

As a result, Alembic used the default database configuration, which pointed to `localhost:5432`. Inside the backend container, `localhost` refers to the backend container itself, not a separate PostgreSQL service.

The database connection failed, migrations could not complete, and Uvicorn never started.

### Investigation

I traced the backend startup process through several files:

- `backend/Dockerfile` — confirmed the container uses `entrypoint.sh`.
- `backend/entrypoint.sh` — confirmed migrations run before Uvicorn.
- `backend/app/config.py` — identified `DATABASE_URL` and the default PostgreSQL settings.
- `backend/alembic/env.py` — confirmed Alembic obtains its connection URL through `get_settings().sqlalchemy_url`.
- `backend/app/database.py` — confirmed the SQLAlchemy engine uses the same application settings.

This helped identify the missing PostgreSQL dependency in the CI smoke-test environment.

### Solution

I updated the `smoke-test` job in `.github/workflows/cd.yml`.

The new workflow:

1. Pulls the exact backend and frontend images using their build digests.
2. Creates an isolated Docker network.
3. Starts a PostgreSQL 16 container with dedicated test credentials.
4. Waits until PostgreSQL reports a healthy status.
5. Starts the backend with an explicit `DATABASE_URL` pointing to PostgreSQL through Docker DNS (`db:5432`).
6. Allows the backend entrypoint to execute Alembic migrations normally.
7. Checks the backend `/health/alive` endpoint.
8. Checks the backend `/health/ready` endpoint.
9. Starts the frontend and checks its HTTP response.
10. Collects container status and logs before cleanup.

The smoke-test database uses temporary credentials and does not contain production data.

### Verification

The updated GitHub Actions smoke-test completed successfully.

All checks passed:

- PostgreSQL became healthy.
- Backend container started successfully.
- Alembic migrations completed.
- Backend liveness check passed.
- Backend readiness check passed.
- Frontend HTTP check passed.

**Result:** The CI smoke-test now verifies that the backend and frontend images can run together with a real PostgreSQL instance, rather than testing the backend in an incomplete environment.
