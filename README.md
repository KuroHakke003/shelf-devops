# Shelf

A small reading-list app: React + TypeScript frontend, FastAPI backend, PostgreSQL.
Built as the application layer for a DevOps project: containers, nginx, Kubernetes,
and monitoring are intentionally not included.

## Layout

```
backend/    FastAPI + SQLAlchemy 2.0 + psycopg 3
frontend/   Vite + React 18 + TypeScript
```

## Endpoints

| Method | Path                  | Notes                                             |
|--------|-----------------------|---------------------------------------------------|
| GET    | `/health/alive`       | Always 200 while the process runs (liveness)      |
| GET    | `/health/ready`       | 200 if Postgres answers, otherwise 503 (readiness)|
| GET    | `/metrics`            | Prometheus metrics                                |
| GET    | `/api/books`          | Filters: `status`, `q`, `limit`, `offset`         |
| POST   | `/api/books`          | Create                                            |
| GET    | `/api/books/{id}`     | Read                                              |
| PATCH  | `/api/books/{id}`     | Partial update                                    |
| DELETE | `/api/books/{id}`     | Delete (204)                                      |
| GET    | `/api/docs`           | Swagger UI                                        |

The frontend only uses relative URLs (`/api/...`, `/health/...`). Whatever serves it
must route `/api` and `/health` to the backend; Vite's dev proxy does this locally.

## Backend configuration (env vars)

| Variable | Default | |
|---|---|---|
| `DATABASE_URL` | unset | Full URL; wins over the parts below if set |
| `POSTGRES_HOST` / `PORT` / `DB` / `USER` / `PASSWORD` | `localhost` / `5432` / `readshelf` / `readshelf` / `readshelf` | |
| `CORS_ORIGINS` | `http://localhost:5173` | Comma-separated |
| `LOG_LEVEL` | `INFO` | |

Behaviour worth knowing for the infra side:

- The app starts even if Postgres is down. `/health/alive` stays 200, `/health/ready` returns 503.
- Tables are created with `create_all` on startup and on the first successful readiness
  check. It's idempotent, but not a real migration story; swapping it for Alembic run as a
  separate job is a natural next step.
- Stateless: run as many replicas as you like. The backend listens on port 8000.
- `/metrics` skips the two health endpoints so probe traffic doesn't skew the numbers.

## Run locally

Postgres (any way you like), for example:

```bash
docker run -d --name shelf-db -p 5432:5432 \
  -e POSTGRES_USER=readshelf -e POSTGRES_PASSWORD=readshelf -e POSTGRES_DB=readshelf \
  postgres:16
```

Backend (Python 3.12 recommended):

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
pytest
```

Frontend (Node 20+):

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
npm run build      # static files in dist/
```

## Tests

`pytest` runs against in-memory SQLite, so no Postgres is needed. The health tests cover
`/health/alive` → 200 (including when the DB is down) and `/health/ready` → 200 / 503.
