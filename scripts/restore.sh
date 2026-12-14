#!/usr/bin/env bash
set -Eeuo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

DB_SERVICE="db"
DB_USER="shelf_user"
PRODUCTION_DB="shelf_db"

if [[ $# -ne 2 ]]; then
    echo "Usage: $0 <backup_file> <target_database>"
    exit 1
fi

BACKUP_FILE="$(realpath "$1")"
TARGET_DB="$2"

if [[ ! -f "$BACKUP_FILE" || ! -r "$BACKUP_FILE" ]]; then
    echo "ERROR: Backup file does not exist or is not readable"
    exit 1
fi

if [[ "$TARGET_DB" == "$PRODUCTION_DB" ]]; then
    echo "ERROR: Restoring directly into production database is forbidden"
    exit 1
fi

if [[ ! "$TARGET_DB" =~ ^[a-zA-Z_][a-zA-Z0-9_]*$ ]]; then
    echo "ERROR: Invalid database name"
    exit 1
fi

cd "$PROJECT_DIR"

echo "Validating backup archive..."

docker compose exec -T "$DB_SERVICE" \
    pg_restore --list < "$BACKUP_FILE" > /dev/null

echo "Checking target database..."

DB_EXISTS="$(
    docker compose exec -T "$DB_SERVICE" \
        psql -U "$DB_USER" -d postgres -tAc \
        "SELECT 1 FROM pg_database WHERE datname = '$TARGET_DB';"
)"

if [[ "$DB_EXISTS" == "1" ]]; then
    echo "ERROR: Target database already exists: $TARGET_DB"
    echo "Refusing to overwrite an existing database."
    exit 1
fi

echo "Creating database: $TARGET_DB"

docker compose exec -T "$DB_SERVICE" \
    createdb -U "$DB_USER" "$TARGET_DB"

echo "Restoring backup..."

if ! docker compose exec -T "$DB_SERVICE" \
    pg_restore -U "$DB_USER" -d "$TARGET_DB" \
    --no-owner --no-acl --exit-on-error < "$BACKUP_FILE"; then

    echo "ERROR: Restore failed. Removing incomplete database..."

    docker compose exec -T "$DB_SERVICE" \
        dropdb -U "$DB_USER" --if-exists "$TARGET_DB"

    exit 1
fi

echo "Restore completed successfully: $TARGET_DB"
