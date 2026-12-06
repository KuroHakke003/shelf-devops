# Shelf

A full-stack reading-list application used as a hands-on DevOps learning and portfolio project.

Shelf is designed to practice building, containerizing, testing, deploying, securing, monitoring, and automating an application across Docker Compose and, later, Kubernetes environments.

The project documents practical infrastructure work, engineering decisions, and progress while building toward cloud infrastructure and Kubernetes deployment.

## Project Overview

Shelf is a small reading-list application consisting of:

- **Frontend:** React 18 + TypeScript (Vite)
- **Backend:** FastAPI + SQLAlchemy 2 + psycopg 3
- **Database:** PostgreSQL 16

### Current Deployment Environment

- Docker Compose running the frontend (Nginx), backend (FastAPI), and PostgreSQL.
- Private remote access to the development VM through Tailscale.

### Planned Environments and Capabilities

- Docker image publishing to GitHub Container Registry (GHCR).
- Continuous deployment.
- Kubernetes (K3s) deployment with Helm.
- Monitoring and alerting with Prometheus and Grafana.
- Prometheus metrics endpoint is already implemented.

---

## Architecture

### Current Architecture

```text
                     Client
                       |
                Host / Tailscale
                       |
                Frontend (Nginx)
                    :80
                       |
              +--------+--------+
              |                 |
          Static files       /api, /health
                                |
                         Backend (FastAPI)
                             :8000
                                |
                         PostgreSQL 16
                                |
                          Named Volume
                            (pgdata)
```

### Component Responsibilities

- **Frontend:** Serves the built React application and reverse-proxies `/api/` and `/health/` requests to the backend.
- **Backend:** Stateless FastAPI application exposing API endpoints, liveness, readiness, and Prometheus metrics.
- **Database:** PostgreSQL 16 stores application data in a Docker named volume.
- **Nginx:** Handles static file serving and reverse proxying inside the frontend container.

---

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Backend | Python 3.12, FastAPI, Uvicorn |
| Database | PostgreSQL 16 |
| ORM / Database Access | SQLAlchemy 2, psycopg 3 |
| Containers | Docker, Docker Compose |
| Reverse Proxy | Nginx |
| CI | GitHub Actions |
| Container Registry | GitHub Container Registry (GHCR) |
| Private Access | Tailscale, SSH |
| Metrics | Prometheus client (`/metrics`) |

---

## Repository Structure

```text
shelf-devops/
├── backend/
│   ├── app/
│   │   ├── routers/
│   │   │   ├── __init__.py
│   │   │   ├── books.py
│   │   │   └── health.py
│   │   ├── __init__.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   └── schemas.py
│   ├── tests/
│   │   ├── __init__.py
│   │   ├── conftest.py
│   │   ├── test_books.py
│   │   └── test_health.py
│   ├── Dockerfile
│   ├── pytest.ini
│   ├── requirements-dev.txt
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ApiStatus.tsx
│   │   │   ├── BookForm.tsx
│   │   │   └── BookRow.tsx
│   │   ├── api.ts
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── styles.css
│   │   └── types.ts
│   ├── Dockerfile
│   ├── index.html
│   ├── nginx.conf
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── docs/
│   └── progress-log/
│       ├── 2026-12-03.md
│       ├── 2026-12-04.md
│       └── 2026-12-06.md
│
├── docker-compose.yml
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health/alive` | Liveness check — returns 200 while the process is running. |
| `GET` | `/health/ready` | Readiness check — returns 200 if PostgreSQL is reachable, otherwise 503. |
| `GET` | `/metrics` | Prometheus metrics endpoint. |
| `GET` | `/api/books` | List books with optional filtering and pagination. |
| `POST` | `/api/books` | Create a book. |
| `GET` | `/api/books/{id}` | Retrieve a specific book. |
| `PATCH` | `/api/books/{id}` | Partially update a book. |
| `DELETE` | `/api/books/{id}` | Delete a book. Returns 204 on success. |
| `GET` | `/api/docs` | Swagger UI documentation. |

### Books API Query Parameters

`GET /api/books` supports:

- `status` — filter books by status.
- `q` — search books.
- `limit` — maximum number of results.
- `offset` — pagination offset.

The frontend uses relative URLs (`/api/...` and `/health/...`).

Nginx inside the frontend container reverse-proxies these requests to the backend.

---

## Running with Docker Compose

### Prerequisites

Make sure the following tools are installed:

- Docker Engine
- Docker Compose plugin
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/KuroHakke003/shelf-devops.git
cd shelf-devops
```

### 2. Configure Environment Variables

Create your local environment file:

```bash
cp .env.example .env
```

Edit `.env` and configure the required values.

**Important:** Never commit `.env` or expose application secrets in the repository.

### 3. Start the Application

Build the images and start all services in the background:

```bash
docker compose up --build -d
```

### 4. Check Service Status

```bash
docker compose ps
```

### 5. Inspect Logs

```bash
docker compose logs -f
```

### 6. Access the Application

| Service | URL |
|---|---|
| Frontend | `http://localhost:3000` (or configured host port) |
| Backend directly | `http://localhost:8000` (if exposed) |
| API documentation | `http://localhost:8000/api/docs` (if backend is exposed) |

The frontend's Nginx listens on port 80 inside its container. The host port is configured through Docker Compose environment settings.

---

## Application Behaviour

### Health Checks

The backend is designed to start even when PostgreSQL is temporarily unavailable.

- `/health/alive` returns HTTP 200 while the application process is running.
- `/health/ready` returns HTTP 503 until PostgreSQL becomes reachable.
- Once PostgreSQL is available, readiness returns HTTP 200.

This separates application liveness from dependency availability.

### Database Initialization

Database tables are currently created using SQLAlchemy's `create_all` during application startup / the first successful database initialization.

This operation is idempotent for existing tables.

**Future improvement:** Introduce Alembic for proper database schema migrations.

---

## Continuous Integration (CI)

**Workflow:** `.github/workflows/ci.yml`

GitHub Actions runs the CI pipeline on every push and pull request targeting `main`.

### Pipeline Jobs

| Job | Steps |
|---|---|
| Backend | Python 3.12 → Install dependencies → Run pytest |
| Frontend | Node.js 20 → Install dependencies → TypeScript typecheck → Production build |

### Testing Environment

- Backend tests run against in-memory SQLite.
- No external PostgreSQL instance is required for the current CI test suite.
- Frontend typechecking and production builds are validated independently.

---

## Project Roadmap

### Completed

- [x] Application layer (FastAPI + React + PostgreSQL).
- [x] Health checks (liveness and readiness).
- [x] Prometheus metrics endpoint.
- [x] Backend Dockerfile.
- [x] Multi-stage frontend Dockerfile.
- [x] Docker Compose stack (database, backend, frontend).
- [x] Non-root containers.
- [x] Container healthchecks.
- [x] `.dockerignore` configuration.
- [x] Environment-based configuration.
- [x] GitHub Actions CI (backend tests and frontend build).
- [x] Private remote access to the development VM through Tailscale.
- [x] Progress and learning logs.

### In Progress / Next Steps

- [ ] Build and publish Docker images to GHCR (`latest` and commit SHA tags).
- [ ] Implement continuous deployment to the Ubuntu VM.
- [ ] Prepare Kubernetes (K3s) manifests.
- [ ] Create a Helm chart.
- [ ] Deploy and configure Prometheus and Grafana.
- [ ] Configure monitoring and alerting.
- [ ] Implement additional security hardening and operational practices.

---

## Project Goals

Shelf is primarily a hands-on DevOps learning and portfolio project.

The main focus is to gain practical experience with:

- Containerization and container orchestration.
- CI/CD automation.
- Infrastructure deployment and configuration.
- Linux server administration.
- Network security and private remote access.
- Monitoring, metrics, and alerting.
- Application reliability and health checks.
- Kubernetes and Helm.
- Operational documentation and engineering decision-making.

The application provides a realistic workload for practicing infrastructure and deployment workflows.

**Shelf is a learning and portfolio environment. It is not intended to be represented as a fully production-ready system.**
