# PostgreSQL Backup and Restore

## 1. Overview

Shelf uses PostgreSQL 16 as its primary database.

A backup and restore workflow is implemented to protect application data and provide a way to recover the database in case of data loss or corruption.

The workflow consists of:

- Automated PostgreSQL backups.
- Backup archive validation.
- Automatic retention of the 7 most recent backups.
- Database restoration into a separate target database.
- Daily scheduled execution using cron.

## 2. Backup Architecture

### Backup location

Backups are stored outside the project repository and Docker Compose volumes:

```text
~/shelf/
├── readshelf/
│   └── scripts/
│       ├── backup.sh
│       └── restore.sh
└── backups/
    └── postgres/
        ├── shelf_YYYY-MM-DD_HHMMSS.dump
        └── backup.log
```

Keeping backups outside the repository and PostgreSQL data volume separates backup files from the application deployment.

### Backup format

Backups are created using PostgreSQL `pg_dump` with the custom archive format (`-Fc`).

This format supports archive inspection and flexible restoration using `pg_restore`.

### Backup process

The `scripts/backup.sh` script performs the following operations:

1. Checks that the PostgreSQL container is running.
2. Creates a database dump using `pg_dump`.
3. Writes the dump to a temporary file.
4. Validates the archive using `pg_restore --list`.
5. Checks that the resulting file is not empty.
6. Moves the validated archive to its final filename.
7. Removes backups exceeding the retention limit.
8. Writes execution details to `backup.log`.

Backup filenames use UTC timestamps:

```text
shelf_YYYY-MM-DD_HHMMSS.dump
```

## 3. Retention Policy

The backup script retains the **7 most recent backup archives**.

Older archives are automatically removed after a successful new backup.

This limits local storage consumption while maintaining several recent recovery points.

## 4. Automated Scheduling

Backups are scheduled using the Linux cron service.

Current crontab entry:

```cron
0 2 * * * /home/kuro/shelf/readshelf/scripts/backup.sh
```

Schedule:

- Frequency: Daily
- Execution time: 02:00 UTC
- Service: `cron`
- Script: `scripts/backup.sh`

The cron service is enabled and running on the host.

To inspect the configured schedule:

```bash
crontab -l
```

To inspect backup execution logs:

```bash
tail -n 20 ~/shelf/backups/postgres/backup.log
```

## 5. Manual Backup

A backup can also be created manually:

```bash
cd ~/shelf/readshelf
./scripts/backup.sh
```

The script reports the backup result and records execution details in the log file.

## 6. Database Restoration

Restoration is performed using `scripts/restore.sh`.

The script requires two arguments:

1. Path to an existing backup archive.
2. Name of the target database.

Example:

```bash
./scripts/restore.sh \
  ~/shelf/backups/postgres/shelf_2026-12-14_165251.dump \
  readshelf_restore
```

The restore script:

1. Validates the backup file.
2. Checks the archive using `pg_restore --list`.
3. Verifies that the target database does not already exist.
4. Prevents restoration directly into the production database.
5. Creates the target database.
6. Restores the archive using `pg_restore`.
7. Removes the incomplete target database if restoration fails.

Existing databases are not overwritten.

## 7. Restore Verification

A restoration test was successfully performed using a separate database named `readshelf_restore`.

The following checks were completed.

**Database tables:**

```sql
\dt
```

The restored database contained:

- `books`
- `alembic_version`

**Restored records:**

```sql
SELECT COUNT(*) FROM books;
```

Result:

```text
3
```

**Migration state:**

```sql
SELECT * FROM alembic_version;
```

Restored revision:

```text
7b1e00a5707c
```

The restored database contained the expected tables, three book records, and the expected Alembic migration revision.

## 8. Current Implementation Status

| Component | Status |
|---|---|
| PostgreSQL backup script | Implemented |
| Custom-format backup archives | Implemented |
| Archive validation | Implemented |
| Temporary-file handling | Implemented |
| 7-backup retention policy | Configured |
| Restore script | Implemented |
| Protection against production DB overwrite | Implemented |
| Restore verification | Successfully tested |
| Daily cron schedule | Configured |
| Cron service | Active and enabled |
| Backup logging | Implemented |

## 9. Limitations and Future Improvements

Current backups are stored locally on the same host as the application.

This protects against certain database-level failures but does not protect against complete host failure, disk loss, or physical damage.

Potential future improvements:

- Off-site backup storage.
- Backup encryption.
- Backup monitoring and failure notifications.
- Periodic automated restore testing.

These improvements are not part of the current implementation.
