# Shelf

A full-stack reading-list application built as the application layer of a hands-on DevOps engineering and portfolio project.

Shelf provides a realistic application workload for practicing containerization, CI/CD automation, deployment reliability, database operations, monitoring, and infrastructure engineering.

The primary focus of this project is building, deploying, and maintaining the infrastructure around an application.

## Project Overview

Shelf consists of three main components:

- **Frontend:** React 18, TypeScript, and Vite.
- **Backend:** FastAPI, Python 3.12, and SQLAlchemy 2.
- **Database:** PostgreSQL 16.

The application provides a web interface for managing a personal reading list through a REST API.

### Current Environment

- Docker Engine and Docker Compose.
- Three independent application containers.
- Nginx reverse proxy.
- Persistent PostgreSQL storage.
- Environment-based configuration.
- Docker health checks and health-based service dependencies.
- Alembic database migrations.
- GitHub Actions CI/CD.
- GitHub Container Registry (GHCR).
- Immutable image tags based on Git commit SHA.
- Automated image signing with Cosign.
- Container smoke testing with PostgreSQL.
- Automated deployment to an Ubuntu VM.
- Private deployment connectivity through Tailscale and SSH.
- Pinned SSH host fingerprint verification.
- Automated deployment rollback.
- PostgreSQL integration testing.
- Automated PostgreSQL backup and restore.

## Architecture

### Application Architecture

```text
                     Client / Browser
                           |
                           v
                    Frontend (Nginx)
                       Port 80
                           |
                 +---------+---------+
                 |                   |
             Static files        /api /health
                                     |
                                     v
                                Backend (FastAPI)
                                    Port 8000
                                     |
                                     v
                                  PostgreSQL
                                    Port 5432
                                     |
                                     v
                                Docker Volume
                                    pgdata
```

### Component Responsibilities

| Component | Responsibility |
|---|---|
| Frontend | React-based user interface. |
| Nginx | Serves frontend assets and reverse-proxies API and health requests. |
| Backend | REST API, application logic, health endpoints, and metrics. |
| PostgreSQL | Persistent application data storage. |
| Alembic | Database schema versioning and migrations. |
| Docker Compose | Defines and manages application services. |

The frontend communicates with the backend through relative URLs.

Nginx forwards `/api/` and `/health/` requests to the backend over the internal Docker network.

The frontend never accesses PostgreSQL directly.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Backend | Python 3.12, FastAPI, Uvicorn |
| Database | PostgreSQL 16 |
| ORM | SQLAlchemy 2 |
| Database Driver | psycopg 3 |
| Database Migrations | Alembic |
| Containers | Docker, Docker Compose |
| Reverse Proxy | Nginx |
| CI/CD | GitHub Actions |
| Container Registry | GitHub Container Registry |
| Image Signing | Cosign |
| Deployment Connectivity | Tailscale, SSH |
| Testing | pytest, FastAPI TestClient, PostgreSQL |
| Metrics | Prometheus FastAPI Instrumentator |
| Backup | PostgreSQL pg_dump, pg_restore |
| Automation | Bash, Linux cron |

## Repository Structure

```text
shelf-devops/
│
├── .github/
│   └── workflows/
│       └── cd.yml
│
├── backend/
│   ├── alembic/
│   │   ├── versions/
│   │   ├── env.py
│   │   └── script.py.mako
│   │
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
│   │
│   ├── tests/
│   │   ├── __init__.py
│   │   ├── conftest.py
│   │   ├── test_books.py
│   │   └── test_health.py
│   │
│   ├── Dockerfile
│   ├── entrypoint.sh
│   ├── alembic.ini
│   ├── pytest.ini
│   ├── requirements.txt
│   └── requirements-dev.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── api.ts
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── styles.css
│   │   └── types.ts
│   │
│   ├── Dockerfile
│   ├── index.html
│   ├── nginx.conf
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── scripts/
│   ├── backup.sh
│   └── restore.sh
│
├── docs/
│   ├── accidents/
│   │   ├── database-connection-failure.md
│   │   └── smoke-test-problem.md
│   │
│   ├── progress-log/
│   │   ├── 2026-12-03.md
│   │   ├── 2026-12-04.md
│   │   ├── 2026-12-06.md
│   │   ├── 2026-12-12.md
│   │   └── 2026-12-15.md
│   │
│   └── backup-restore.md
│
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md
```

## Application Features

### Reading List Management

Shelf currently supports:

- Creating and deleting books.
- Retrieving individual books.
- Listing all books.
- Updating existing books.
- Reading status management.
- Book ratings (1–5).
- Optional notes.
- Searching by title and author.
- Filtering by reading status.
- Pagination.

### Health Checks

The backend exposes two separate health endpoints:

| Endpoint | Purpose |
|---|---|
| `/health/alive` | Checks whether the application process is running. |
| `/health/ready` | Checks whether the application can access PostgreSQL. |

Liveness does not depend on database availability.

Readiness returns HTTP 503 when PostgreSQL is unavailable and HTTP 200 when the application is ready to serve requests.

Docker health checks use these endpoints to monitor container health.

### Database Migrations

Database schema changes are managed through Alembic.

The backend container uses an entrypoint script that executes:

```bash
alembic upgrade head
```

before starting Uvicorn.

This ensures that pending database migrations are applied before the application begins serving requests.

### Metrics

The backend exposes a Prometheus-compatible endpoint:

`GET /metrics`

Currently exposed metrics include HTTP request counts, request duration, and in-progress requests.

A complete Prometheus and Grafana monitoring stack remains a planned infrastructure stage.

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health/alive` | Liveness check |
| GET | `/health/ready` | Readiness check |
| GET | `/metrics` | Prometheus metrics |
| GET | `/api/books` | List books |
| POST | `/api/books` | Create a book |
| GET | `/api/books/{id}` | Retrieve a book |
| PATCH | `/api/books/{id}` | Update a book |
| DELETE | `/api/books/{id}` | Delete a book |
| GET | `/api/docs` | Swagger UI |

### Books API Query Parameters

`GET /api/books` supports:

| Parameter | Description |
|---|---|
| `status` | Filter by reading status. |
| `q` | Search by title or author. |
| `limit` | Maximum number of results. |
| `offset` | Pagination offset. |

## Configuration

Application configuration is managed through environment variables.

A template is provided in `.env.example`.

Create your local configuration:

```bash
cp .env.example .env
```

Available variables:

| Variable | Purpose |
|---|---|
| `POSTGRES_USER` | PostgreSQL username |
| `POSTGRES_PASSWORD` | PostgreSQL password |
| `POSTGRES_DB` | Database name |
| `POSTGRES_PORT` | Host PostgreSQL port |
| `DATABASE_URL` | Backend database connection string |
| `BACKEND_PORT` | Host backend port |
| `FRONTEND_PORT` | Host frontend port |

The backend can use a complete `DATABASE_URL` or individual PostgreSQL configuration values.

For Docker Compose deployments, the database hostname must resolve to the PostgreSQL service name (`db`) rather than `localhost`.

Host shell environment variables can override values loaded from `.env` during Compose interpolation. Use `docker compose config` to inspect the resolved configuration when troubleshooting environment-related issues.

Never commit `.env` or expose application secrets in the repository.

## Running Locally

### Prerequisites

- Git
- Docker Engine
- Docker Compose plugin

### 1. Clone the Repository

```bash
git clone https://github.com/KuroHakke003/shelf-devops.git

cd shelf-devops
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and configure the required database credentials and connection string.

### 3. Start the Application

The Compose configuration uses prebuilt images from GHCR.

Pull the images and start the application:

```bash
docker compose pull

docker compose up -d
```

If the GHCR packages are private, authenticate with GHCR before pulling them.

### 4. Verify the Services

```bash
docker compose ps
```

Inspect application logs:

```bash
docker compose logs -f
```

### 5. Access the Application

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend | http://localhost:8000 |
| API Documentation | http://localhost:8000/api/docs |
| Liveness | http://localhost:3000/health/alive |
| Readiness | http://localhost:3000/health/ready |

Host ports can be changed through environment variables.

### Stop the Application

```bash
docker compose down
```

To remove the database volume as well:

```bash
docker compose down -v
```

**Warning:** Removing the volume permanently deletes the stored PostgreSQL data.

## Docker Configuration

The application uses three separate containers:

- `shelf-frontend`
- `shelf-backend`
- `shelf-db`

### Container Improvements

- Multi-stage frontend Docker build.
- Python slim backend image.
- Non-root backend execution.
- Restricted backend image contents.
- Docker health checks.
- Restart policies.
- Persistent PostgreSQL named volume.
- Internal service communication.
- Environment-based configuration.
- Dedicated `.dockerignore` files.
- Alembic migrations executed during backend startup.

Docker Compose uses health-based service dependencies:

- Backend waits for PostgreSQL to become healthy.
- Frontend waits for the backend to become healthy.

## Testing

Backend tests are implemented using pytest and FastAPI TestClient.

### PostgreSQL Integration Testing

Backend integration tests use a dedicated PostgreSQL database instead of relying exclusively on an in-memory SQLite database.

A separate test database is used to avoid interfering with application data.

Test configuration is provided through:

```text
TEST_DATABASE_URL
```

The integration test environment uses PostgreSQL 16.

### Backend Test Coverage

- Liveness endpoint behavior.
- Readiness endpoint behavior.
- Database dependency failure simulation.
- Book creation and retrieval.
- Input validation.
- Book filtering and searching.
- Book updates and deletion.
- HTTP response codes.
- PostgreSQL-backed database operations.

### Test Results

The PostgreSQL integration test suite was successfully executed.

```text
8 passed
```

The test run also reported deprecation warnings from dependencies. These did not cause test failures.

### Frontend Validation

The frontend pipeline validates:

- TypeScript types.
- Production build.

### Container Smoke Testing

The CI pipeline performs runtime checks against the built Docker images.

The smoke-test environment starts a temporary PostgreSQL 16 container and then:

- Waits for PostgreSQL to become healthy.
- Starts the backend with an explicit `DATABASE_URL`.
- Allows the backend entrypoint to run Alembic migrations.
- Checks `/health/alive`.
- Checks `/health/ready`.
- Starts the frontend and checks its HTTP response.
- Collects container status and logs during cleanup.

This verifies that the built backend and frontend images can start in a Docker environment with PostgreSQL available.

The smoke test is separate from the pytest suite and does not replace dedicated PostgreSQL integration tests.

## CI/CD Pipeline

The CI/CD pipeline is implemented in:

`.github/workflows/cd.yml`

GitHub Actions triggers the workflow on:

- Pushes to `main`.
- Pull requests targeting `main`.

Image publishing, signing, and deployment are restricted to pushes to `main`.

### Pipeline Overview

```text
              Push / Pull Request
                      |
                      v
                +-----+-----+
                |           |
                v           v
           Backend CI   Frontend CI
           PostgreSQL   Typecheck
           pytest       Build
                |           |
                +-----+-----+
                      |
                 Push to main?
                      |
                      v
                Build & Push
                    GHCR
                      |
                      v
                  Smoke Test
               PostgreSQL + Images
                      |
                      v
                 Cosign Signing
                      |
                      v
              Tailscale Connection
                      |
                      v
                 SSH Deploy
                      |
                      v
              Docker Compose Pull
                      |
                      v
               Health Verification
                      |
              +-------+-------+
              |               |
           Success          Failure
              |               |
              v               v
          Deployment      Automatic
          Complete        Rollback
                              |
                              v
                       Previous Image
```

### Pipeline Stages

| Stage | Responsibilities |
|---|---|
| Backend CI | Python 3.12, dependency installation, PostgreSQL-backed pytest. |
| Frontend CI | Node.js 20, dependency installation, TypeScript typecheck, production build. |
| Build and Push | Build and publish frontend and backend images to GHCR. |
| Smoke Test | Start PostgreSQL and the built images; verify backend liveness, readiness, and frontend availability. |
| Image Signing | Sign published images using Cosign and their immutable digests. |
| Deployment | Connect to the Ubuntu VM through Tailscale and SSH, pull SHA-tagged images, and update Docker Compose services. |
| Rollback | Restore the previously deployed image when deployment health verification fails. |

### Container Image Tagging

Each successful main-branch build publishes two tags for each application image:

- `latest`
- Git commit SHA

Deployment uses the commit SHA rather than the mutable `latest` tag.

The smoke-test job uses the image digests produced by the build job, ensuring that it checks the exact artifacts built by that workflow run.

This provides traceability between application source code and deployed container images.

### Image Signing

Cosign is used to sign the published images by digest.

This establishes a verifiable image signature for the artifacts produced by the pipeline.

### Deployment

Deployment is performed automatically after successful CI, image publishing, smoke testing, and signing.

The GitHub Actions runner:

1. Connects to the private network through Tailscale.
2. Establishes SSH access to the Ubuntu VM.
3. Verifies the SSH host fingerprint against the pinned known-hosts configuration.
4. Authenticates with GHCR.
5. Selects images tagged with the current Git commit SHA.
6. Pulls the updated frontend and backend images.
7. Runs Docker Compose to update the application.
8. Verifies deployment health.
9. Initiates automatic rollback if deployment health verification fails.

### Automated Deployment Rollback

The deployment workflow implements automatic rollback to the previously deployed application image when a deployment fails its health verification.

The rollback mechanism is designed to:

- Preserve the previously deployed image reference.
- Detect an unsuccessful deployment.
- Restore the previous application image.
- Recover the application without requiring a manual image selection.

The implementation is part of the GitHub Actions deployment workflow.

### SSH Host Verification

Remote deployment uses pinned SSH host fingerprint verification.

The workflow uses:

- `SSH_KNOWN_HOSTS`
- `StrictHostKeyChecking=yes`
- SSH port 22
- A pinned host entry for the deployment VM.

This prevents the deployment runner from blindly trusting an SSH host without verifying its identity.

### Deployment Requirements

Deployment requires the target VM to have Docker, Docker Compose, the application Compose configuration, and its environment configuration already prepared.

Private connectivity is provided through Tailscale.

## Database Backup and Restore

Shelf includes automated PostgreSQL backup and restoration scripts.

The backup system is designed to provide local recovery points independently of the application's Docker containers and PostgreSQL data volume.

### Backup Script

Location:

```text
scripts/backup.sh
```

The script performs the following operations:

1. Checks that the PostgreSQL container is running.
2. Creates a PostgreSQL dump using `pg_dump`.
3. Uses the custom archive format (`-Fc`).
4. Writes the archive to a temporary file.
5. Validates the archive using `pg_restore --list`.
6. Checks that the backup file is not empty.
7. Moves the validated archive to its final location.
8. Retains the 7 most recent backup archives.
9. Logs execution details.

### Backup Storage

Backups are stored outside the project repository and Docker volume:

```text
~/shelf/backups/postgres/
```

Example backup filename:

```text
shelf_YYYY-MM-DD_HHMMSS.dump
```

This separates backup archives from the application deployment and PostgreSQL persistent volume.

### Retention Policy

The backup script is configured to retain the **7 most recent backups**.

Older backup archives are removed when a new successful backup is completed.

### Automated Scheduling

Daily backups are scheduled through Linux cron:

```cron
0 2 * * * /home/kuro/shelf/readshelf/scripts/backup.sh
```

- Frequency: Daily.
- Execution time: 02:00 UTC.
- Scheduler: Linux cron.
- Execution logs: `backup.log`.

### Restore Script

Location:

```text
scripts/restore.sh
```

The restore script:

- Validates the backup archive.
- Checks whether the target database already exists.
- Prevents restoration directly into the production database.
- Refuses to overwrite an existing target database.
- Creates a separate target database.
- Restores the archive using `pg_restore`.
- Removes the incomplete target database if restoration fails.

Example:

```bash
./scripts/restore.sh \
  ~/shelf/backups/postgres/shelf_2026-12-14_165251.dump \
  readshelf_restore
```

### Restore Verification

A restore test was successfully completed using a separate database named `readshelf_restore`.

The restored database was verified to contain:

- `books` table.
- `alembic_version` table.
- 3 restored book records.
- Alembic revision `7b1e00a5707c`.

### Backup and Restore Documentation

Additional operational documentation is available in:

[`docs/backup-restore.md`](docs/backup-restore.md)

It describes the backup architecture, retention policy, scheduling, manual execution, and restoration procedure.

### Current Limitations

Backups are currently stored locally on the same host as the application.

This protects against certain database-level failures but does not provide protection against complete host failure or physical storage loss.

Future improvements include:

- Off-site backup storage.
- Backup encryption.
- Backup failure notifications.
- Periodic automated restore testing.

## Security Considerations

Current security-related implementation includes:

- Environment-based secret configuration.
- Non-root backend container execution.
- Restricted backend image contents.
- Dedicated Docker ignore rules.
- Container health checks.
- Private deployment connectivity through Tailscale.
- Pinned SSH host fingerprint verification.
- Strict SSH host key checking.
- Immutable image tags.
- Cosign image signing.
- Restricted deployment permissions.
- Protection against direct production database restoration.

Further improvements include:

- Application and infrastructure least-privilege hardening.
- More restrictive PostgreSQL permissions.
- Deployment secret and permission review.
- Container security scanning.
- Network policy enforcement.

## Project Status

### Completed

- [x] React frontend and FastAPI backend.
- [x] PostgreSQL integration.
- [x] REST API implementation.
- [x] Liveness and readiness endpoints.
- [x] Prometheus metrics endpoint.
- [x] Backend Dockerfile.
- [x] Multi-stage frontend Dockerfile.
- [x] Docker Compose configuration.
- [x] Persistent PostgreSQL storage.
- [x] Container health checks.
- [x] Non-root backend execution.
- [x] Environment-based configuration.
- [x] Nginx reverse proxy.
- [x] Backend automated tests.
- [x] PostgreSQL integration tests.
- [x] Alembic database migrations.
- [x] Migration execution during backend startup.
- [x] GitHub Actions CI.
- [x] Automated Docker image builds.
- [x] GHCR publishing.
- [x] Immutable Git SHA image tags.
- [x] PostgreSQL-backed container smoke testing.
- [x] Backend liveness and readiness verification in CI.
- [x] Cosign image signing.
- [x] Tailscale-based deployment connectivity.
- [x] Automated SSH deployment.
- [x] Pinned SSH host fingerprint verification.
- [x] Automated deployment rollback.
- [x] PostgreSQL backup automation.
- [x] PostgreSQL restore automation.
- [x] Backup archive validation.
- [x] Seven-backup retention policy configuration.
- [x] Daily cron scheduling.
- [x] Backup execution logging.
- [x] Successful database restore verification.
- [x] Backup and restore documentation.
- [x] Development progress documentation.
- [x] Troubleshooting and incident documentation.
- [x] Deployment and infrastructure security hardening.

### Planned

- [ ] Kubernetes deployment using K3s.
- [ ] Helm chart development.
- [ ] Kubernetes networking and resource management.
- [ ] Prometheus deployment.
- [ ] Grafana dashboards.
- [ ] Alerting configuration.
- [ ] Infrastructure as Code (IaC).

## Project Goals

Shelf is primarily a hands-on DevOps learning and portfolio project.

The main objectives are to gain practical experience with:

- Linux server administration.
- Containerization and Docker.
- Docker Compose orchestration.
- CI/CD automation.
- Container registries and image management.
- Image signing and supply-chain security.
- Continuous deployment.
- Deployment reliability and rollback strategies.
- SSH security and private networking.
- Database operations, migrations, and backup strategies.
- Integration testing with PostgreSQL.
- Monitoring, metrics, and alerting.
- Kubernetes and Helm.
- Infrastructure as Code.
- Infrastructure documentation and operational practices.

The application provides a realistic workload for practicing infrastructure engineering and deployment workflows.

**Project maturity:** Shelf is an actively developed learning and portfolio project. It is not represented as a fully production-ready system.

## Documentation

Development progress and implementation notes are maintained in:

[`docs/progress-log/`](docs/progress-log/)

Troubleshooting records and documented incidents are maintained in:

[`docs/accidents/`](docs/accidents/)

Backup and restore procedures are documented in:

[`docs/backup-restore.md`](docs/backup-restore.md)
