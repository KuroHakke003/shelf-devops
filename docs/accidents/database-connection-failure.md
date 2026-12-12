## Docker Compose — Environment Variable Precedence and Database Connection Failure

### Problem

After running `docker compose up -d`, the backend container became unhealthy even though the PostgreSQL container was healthy.

The frontend did not start because it depended on the backend reaching a healthy state.

Backend logs showed a PostgreSQL connection error:

```text
psycopg.OperationalError:
connection to server at "127.0.0.1", port 5432 failed:
Connection refused
```

### Investigation

I started by checking the available Compose services:

```bash
docker compose config --services
```

The services were correctly named `db`, `backend`, and `frontend`.

Next, I checked the database-related environment variables inside the backend container and inspected the resolved Docker Compose configuration.

The `.env` file contained the expected database connection string:

```text
DATABASE_URL=postgresql+psycopg://shelf_user:***@db:5432/shelf_db
```

However, the resolved Compose configuration showed a different hostname:

```text
DATABASE_URL=postgresql+psycopg://shelf_user:***@localhost:5432/shelf_db
```

This indicated that the value from `.env` was being overridden before Docker Compose passed it to the backend.

### Root Cause

An existing exported `DATABASE_URL` environment variable in the host shell was overriding the value defined in the project's `.env` file.

Docker Compose gives shell environment variables precedence over `.env` values during variable interpolation.

The host shell variable contained `localhost` as the database hostname instead of `db`.

Inside a Docker container, `localhost` refers to the container itself. It does not refer to another Compose service.

Consequently, the backend attempted to connect to PostgreSQL inside its own container rather than using Docker's internal service network.

### Resolution

I checked the exported variable:

```bash
printenv DATABASE_URL
```

Removed the conflicting variable from the current shell session:

```bash
unset DATABASE_URL
```

Then I verified the resolved Compose configuration again:

```bash
docker compose config
```

The backend now received the correct database hostname:

```text
db:5432
```

I recreated the backend container to apply the corrected configuration:

```bash
docker compose up -d --force-recreate backend
```

Finally, I verified the container status and inspected the backend logs:

```bash
docker compose ps
docker logs shelf-backend --tail 50
```

All services started successfully, and the backend established its database connection.

**Result:** Identified and resolved an environment variable precedence issue that caused the backend to connect to the wrong database hostname. All Docker Compose services returned to a healthy state.
