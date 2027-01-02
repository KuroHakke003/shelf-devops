# Shelf

A full-stack reading-list application built as the application layer of a hands-on DevOps engineering and portfolio project.

Shelf provides a realistic application workload for practicing containerization, CI/CD automation, Kubernetes orchestration, deployment reliability, database operations, monitoring, and infrastructure engineering.

The primary focus of this project is building, deploying, and maintaining the infrastructure around an application.

## Project Overview

Shelf consists of three main components:

- **Frontend:** React 18, TypeScript, and Vite.
- **Backend:** FastAPI, Python 3.12, and SQLAlchemy 2.
- **Database:** PostgreSQL 16.

The application provides a web interface for managing a personal reading list through a REST API.

### Current Environment

The project currently supports two deployment environments:

**Docker Compose**
- Three independent application containers.
- Nginx reverse proxy.
- Persistent PostgreSQL storage.
- Environment-based configuration.
- Docker health checks and health-based service dependencies.
- Automated deployment through GitHub Actions.

**Kubernetes (K3s)**
- Single-node K3s cluster.
- Kubernetes Deployments and Services.
- PostgreSQL StatefulSet.
- PersistentVolumeClaim using local-path storage.
- ConfigMap and Secret configuration.
- Traefik Ingress Controller.
- Application access through `shelf.local`.
- Kubernetes health probes and resource requests/limits.
- PostgreSQL data migrated from Docker Compose and verified after cutover.

**CI/CD and Security**
- GitHub Actions CI/CD.
- GitHub Container Registry (GHCR).
- Immutable image tags based on Git commit SHA.
- Automated image signing with Cosign.
- Container smoke testing with PostgreSQL.
- Automated deployment to an Ubuntu VM.
- Private deployment connectivity through Tailscale and SSH.
- Pinned SSH host fingerprint verification.
- Automated Docker Compose deployment rollback.

**Database Operations**
- Alembic database migrations.
- PostgreSQL integration testing.
- Automated PostgreSQL backup and restore scripts for Docker Compose.
- Backup archive validation and retention.
- Successful PostgreSQL migration from Docker Compose to K3s.

## Architecture

### Application Architecture

The application uses the same frontend, backend, and PostgreSQL components in both deployment environments.

**Docker Compose architecture**

```text
                    Client / Browser
                           |
                           v
                    Frontend (Nginx)
                       Port 80
                           |
                    /api and /health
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

**Kubernetes architecture**

```text
                    Client / Browser
                           |
                           v
                     Traefik Ingress
                           |
                       shelf.local
                           |
                           v
                    Frontend Service
                           |
                           v
                    Frontend Pod
                      (Nginx)
                           |
                     /api and /health
                           |
                           v
                    Backend Service
                           |
                           v
                    Backend Pod
                      (FastAPI)
                           |
                           v
                    PostgreSQL Service
                           |
                           v
                 PostgreSQL StatefulSet
                           |
                           v
                    PersistentVolume
                      (local-path)
```

### Component Responsibilities

| Component | Responsibility |
|---|---|
| Frontend | React-based user interface. |
| Nginx | Serves frontend assets and reverse-proxies API and health requests. |
| Backend | REST API, application logic, health endpoints, and metrics. |
| PostgreSQL | Persistent application data storage. |
| Alembic | Database schema versioning and migrations. |
| Docker Compose | Local container orchestration. |
| Kubernetes | Application and database orchestration in K3s. |
| StatefulSet | Manages the PostgreSQL workload. |
| PersistentVolumeClaim | Provides persistent database storage. |
| Traefik | Kubernetes ingress controller and HTTP routing. |
| ConfigMap | Stores non-sensitive application configuration. |
| Secret | Stores database credentials and connection information. |

The frontend communicates with the backend through relative URLs.

Nginx forwards `/api/` and `/health/` requests to the backend over the internal service network.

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
| Container Orchestration | Kubernetes, K3s |
| Reverse Proxy | Nginx |
| Ingress Controller | Traefik |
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
│   │   │   ├── books.py
│   │   │   └── health.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   └── schemas.py
│   │
│   ├── tests/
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
├── k8s/
│   ├── backend/
│   │   ├── backend-deployment.yaml
│   │   └── backend-service.yaml
│   │
│   ├── config/
│   │   └── database-config.yaml
│   │
│   ├── database/
│   │   ├── postgres-pvc.yaml
│   │   ├── postgres-service.yaml
│   │   └── postgres-statefulset.yaml
│   │
│   ├── frontend/
│   │   ├── frontend-deployment.yaml
│   │   └── frontend-service.yaml
│   │
│   ├── ingress/
│   │
│   ├── ingress.yaml
│   └── namespace.yaml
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

These endpoints are used by Docker health checks and Kubernetes probes.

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

For Kubernetes deployments, the backend uses the PostgreSQL Service hostname (`postgres`) within the `shelf` namespace.

Kubernetes credentials and connection information are provided through a Secret named `shelf-secrets`. The Secret is created separately and is not stored in the repository.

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
| Frontend | `http://localhost:3000` |
| Backend | `http://localhost:8000` |
| API Documentation | `http://localhost:8000/api/docs` |
| Liveness | `http://localhost:3000/health/alive` |
| Readiness | `http://localhost:3000/health/ready` |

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

The Compose deployment uses three separate containers:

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

## Kubernetes Deployment (K3s)

Shelf has been deployed to a single-node K3s cluster running on Ubuntu.

The Kubernetes deployment uses the same application images published to GHCR.

### Cluster Environment

| Component | Configuration |
|---|---|
| Kubernetes Distribution | K3s |
| Cluster Type | Single-node |
| Operating System | Ubuntu 26.04 LTS |
| Container Runtime | containerd |
| Ingress Controller | Traefik |
| Storage Provisioner | local-path |
| Application Namespace | `shelf` |

### Kubernetes Resources

The deployment is defined through Kubernetes YAML manifests in `k8s/`.

| Resource | Name | Purpose |
|---|---|---|
| Namespace | `shelf` | Isolates application resources. |
| ConfigMap | `shelf-database-config` | Non-sensitive PostgreSQL configuration. |
| Secret | `shelf-secrets` | Database password and connection string. |
| StatefulSet | `postgres` | Runs PostgreSQL. |
| PersistentVolumeClaim | `postgres-data` | Requests persistent database storage. |
| Service | `postgres` | Provides internal database networking. |
| Deployment | `backend` | Runs the FastAPI application. |
| Service | `backend` | Exposes the backend internally. |
| Deployment | `frontend` | Runs the Nginx frontend. |
| Service | `frontend` | Exposes the frontend internally. |
| Ingress | `shelf-ingress` | Routes external HTTP traffic to the frontend. |

### PostgreSQL Persistence

PostgreSQL is deployed using a StatefulSet with one replica.

Persistent storage is provided through a PersistentVolumeClaim:

- Storage class: `local-path`.
- Requested capacity: `5Gi`.
- Access mode: `ReadWriteOnce`.

The PostgreSQL data directory is mounted at:

```text
/var/lib/postgresql/data
```

Persistence was verified by restarting the PostgreSQL StatefulSet Pod and confirming that previously stored application data remained available.

The current local-path storage configuration is intended for a single-node lab environment. It does not provide storage replication or protection against node and physical disk failure.

### Application Deployments

The backend and frontend run as separate Kubernetes Deployments.

**Backend**
- Image: `ghcr.io/kurohakke003/shelf-backend`
- Container port: `8000`
- Database connection supplied through Kubernetes Secret.
- Readiness probe: `/health/ready`
- Liveness probe: `/health/alive`
- CPU and memory requests and limits configured.

**Frontend**
- Image: `ghcr.io/kurohakke003/shelf-frontend`
- Container port: `80`
- Nginx reverse proxy forwards API and health requests to the backend Service.
- Readiness and liveness probes configured.
- CPU and memory requests and limits configured.

Both application images are publicly available through GHCR, so an image pull secret is not currently required.

### Ingress and Application Access

Traefik is used as the Kubernetes Ingress Controller.

The Ingress resource routes HTTP traffic for:

```text
shelf.local
```

to the frontend Service.

For the current lab environment, the hostname resolves to the Traefik address:

```text
192.168.1.13
```

Add the corresponding hostname mapping to the client machine's hosts file when accessing the application from a local network:

```text
192.168.1.13 shelf.local
```

Then open:

```text
http://shelf.local
```

The IP address is specific to the current lab environment and may differ in another cluster.

### Kubernetes Verification

Inspect application resources:

```bash
kubectl get all -n shelf
```

Check persistent storage:

```bash
kubectl get pvc -n shelf
```

Check Ingress:

```bash
kubectl get ingress -n shelf
```

Inspect application logs:

```bash
kubectl logs deployment/backend -n shelf
kubectl logs deployment/frontend -n shelf
```

Check backend rollout:

```bash
kubectl rollout status deployment/backend -n shelf
```

### Database Migration from Docker Compose to K3s

The existing PostgreSQL database was successfully migrated from the Docker Compose environment to the K3s deployment.

The migration process included:

1. Creating and validating a PostgreSQL custom-format backup using `pg_dump`.
2. Copying the archive into the PostgreSQL Pod.
3. Restoring the archive into a separate temporary database.
4. Verifying the restored database schema and Alembic revision.
5. Comparing all application records between the original and restored databases.
6. Stopping the backend Deployment to prevent active database connections.
7. Preserving the existing K3s database under a separate name.
8. Promoting the restored database to `shelf_db`.
9. Restarting the backend and verifying application functionality.

The restored database contained three book records.

The following data was verified against the original Compose database:

- Record IDs.
- Titles and authors.
- Reading statuses.
- Ratings and notes.
- Creation and update timestamps.

The Alembic revision was also verified:

```text
7b1e00a5707c
```

After the database cutover, the backend and frontend were verified to work with the migrated data.

The original Compose environment was retained as an additional recovery reference.

### Current Kubernetes Limitations

The current K3s deployment is manually managed through Kubernetes manifests.

The existing GitHub Actions workflow still performs automated Docker Compose deployment. Kubernetes deployment automation has not yet been integrated into the pipeline.

Additional work is required for:

- Automated Kubernetes deployments from GitHub Actions.
- Helm chart development.
- Kubernetes-specific backup and restore automation.
- Off-node persistent storage and recovery.
- Kubernetes monitoring and alerting.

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
                 +----+----+
                 |         |
                 v         v
            Backend CI  Frontend CI
            PostgreSQL  Typecheck
            pytest      Build
                 |         |
                 +----+----+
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
                +-----+-----+
                |           |
             Success      Failure
                |           |
                v           v
            Deployment   Automatic
            Complete     Rollback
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
- SSH port 22.
- A pinned host entry for the deployment VM.

This prevents the deployment runner from blindly trusting an SSH host without verifying its identity.

### Deployment Requirements

The current automated deployment requires the target VM to have Docker, Docker Compose, the application Compose configuration, and its environment configuration already prepared.

Private connectivity is provided through Tailscale.

**Kubernetes deployment automation is a planned extension of the current pipeline.**

## Database Backup and Restore

Shelf includes automated PostgreSQL backup and restoration scripts for the Docker Compose environment.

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

The existing backup and restore scripts target the Docker Compose PostgreSQL service.

The K3s database migration was completed using a validated PostgreSQL archive and manual restore operations, but automated K3s backup and restore have not yet been implemented.

Backups are currently stored locally on the same host as the application.

This protects against certain database-level failures but does not provide protection against complete host failure or physical storage loss.

Future improvements include:

- K3s-specific backup and restore automation.
- Off-site backup storage.
- Backup encryption.
- Backup failure notifications.
- Periodic automated restore testing.

## Security Considerations

Current security-related implementation includes:

- Environment-based secret configuration.
- Kubernetes Secret-based database configuration.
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
- Kubernetes RBAC review.
- Kubernetes Secret encryption and access review.
- Deployment secret and permission review.
- Container security scanning.
- Network policy enforcement.
- Persistent storage backup and recovery improvements.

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
- [x] PostgreSQL backup automation for Docker Compose.
- [x] PostgreSQL restore automation for Docker Compose.
- [x] Backup archive validation.
- [x] Seven-backup retention policy configuration.
- [x] Daily cron scheduling.
- [x] Backup execution logging.
- [x] Successful database restore verification.
- [x] Backup and restore documentation.
- [x] Development progress documentation.
- [x] Troubleshooting and incident documentation.
- [x] K3s single-node cluster installation.
- [x] Kubernetes namespace and configuration resources.
- [x] Kubernetes PostgreSQL StatefulSet.
- [x] PersistentVolumeClaim provisioning.
- [x] Kubernetes backend Deployment and Service.
- [x] Kubernetes frontend Deployment and Service.
- [x] Kubernetes health probes and resource configuration.
- [x] Traefik Ingress configuration.
- [x] Application access through `shelf.local`.
- [x] PostgreSQL persistence verification after Pod restart.
- [x] PostgreSQL migration from Docker Compose to K3s.
- [x] Imported database schema and record verification.
- [x] Application verification after database cutover.

### Planned

- [ ] Kubernetes deployment automation through GitHub Actions.
- [ ] Helm chart development.
- [ ] Kubernetes resource and networking improvements.
- [ ] Kubernetes NetworkPolicies.
- [ ] Kubernetes RBAC hardening.
- [ ] Kubernetes-specific PostgreSQL backup and restore automation.
- [ ] Off-site database backups.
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
- Kubernetes and K3s.
- CI/CD automation.
- Container registries and image management.
- Image signing and supply-chain security.
- Continuous deployment.
- Deployment reliability and rollback strategies.
- SSH security and private networking.
- Database operations, migrations, and backup strategies.
- Integration testing with PostgreSQL.
- Monitoring, metrics, and alerting.
- Helm and Kubernetes resource management.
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
