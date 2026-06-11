#!/usr/bin/env sh
# Daily PostgreSQL backup — retention 30 days
# Usage: ./scripts/backup-db.sh

set -e

BACKUP_DIR="${BACKUP_DIR:-./backups}"
RETENTION_DAYS="${RETENTION_DAYS:-30}"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
FILENAME="sketchquest_${TIMESTAMP}.sql.gz"

mkdir -p "$BACKUP_DIR"

PGHOST="${PGHOST:-localhost}"
PGPORT="${PGPORT:-5432}"
PGUSER="${PGUSER:-postgres}"
PGDATABASE="${PGDATABASE:-sketchquest}"

echo "Backing up $PGDATABASE to $BACKUP_DIR/$FILENAME"
PGPASSWORD="${PGPASSWORD:-postgres}" pg_dump -h "$PGHOST" -p "$PGPORT" -U "$PGUSER" "$PGDATABASE" | gzip > "$BACKUP_DIR/$FILENAME"

find "$BACKUP_DIR" -name 'sketchquest_*.sql.gz' -mtime +"$RETENTION_DAYS" -delete
echo "Backup complete. Old backups older than ${RETENTION_DAYS} days removed."
