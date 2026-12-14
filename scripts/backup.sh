#!/usr/bin/env bash
set -Eeuo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
BACKUP_DIR="$HOME/shelf/backups/postgres"
LOG_FILE="$BACKUP_DIR/backup.log"

DB_SERVICE="db"
DB_USER="shelf_user"
DB_NAME="shelf_db"

RETENTION_COUNT=7

TIMESTAMP="$(date -u '+%Y-%m-%d_%H%M%S')"
BACKUP_FILE="$BACKUP_DIR/shelf_${TIMESTAMP}.dump"
TEMP_FILE="${BACKUP_FILE}.tmp"

mkdir -p "$BACKUP_DIR"

log() {
    echo "[$(date -u '+%Y-%m-%d %H:%M:%S UTC')] $*" | tee -a "$LOG_FILE"
}

cleanup() {
    rm -f "$TEMP_FILE"
}

trap cleanup EXIT

cd "$PROJECT_DIR"

log "Starting PostgreSQL backup"

if ! docker compose ps --status running --services | grep -Fxq "$DB_SERVICE"; then
    log "ERROR: PostgreSQL container is not running"
    exit 1
fi

if ! docker compose exec -T "$DB_SERVICE" \
    pg_dump -U "$DB_USER" -d "$DB_NAME" -Fc > "$TEMP_FILE"; then
    log "ERROR: pg_dump failed"
    exit 1
fi

if ! docker compose exec -T "$DB_SERVICE" \
    pg_restore --list < "$TEMP_FILE" > /dev/null; then
    log "ERROR: Backup archive validation failed"
    exit 1
fi

if [[ ! -s "$TEMP_FILE" ]]; then
    log "ERROR: Backup file is empty"
    exit 1
fi

mv "$TEMP_FILE" "$BACKUP_FILE"

BACKUP_SIZE="$(du -h "$BACKUP_FILE" | cut -f1)"

log "Backup successful: $(basename "$BACKUP_FILE") ($BACKUP_SIZE)"

mapfile -t OLD_BACKUPS < <(
    find "$BACKUP_DIR" -maxdepth 1 -type f -name 'shelf_*.dump' \
        -printf '%f\n' | sort -r | tail -n +"$((RETENTION_COUNT + 1))"
)

for OLD_BACKUP in "${OLD_BACKUPS[@]}"; do
    rm -f -- "$BACKUP_DIR/$OLD_BACKUP"
    log "Removed old backup: $OLD_BACKUP"
done

log "Backup process completed"
