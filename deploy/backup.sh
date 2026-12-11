#!/usr/bin/env bash
# Daily MySQL backup, keeps 14 days. Install via cron (see DEPLOYMENT.md).
# Requires ~/.my.cnf for the backup user so no password appears in the process list.
set -euo pipefail
BACKUP_DIR="${BACKUP_DIR:-$HOME/backups}"
mkdir -p "$BACKUP_DIR"
mysqldump --single-transaction --routines task_manager | gzip > "$BACKUP_DIR/task_manager_$(date +%F).sql.gz"
find "$BACKUP_DIR" -name 'task_manager_*.sql.gz' -mtime +14 -delete
