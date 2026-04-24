#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-/opt/shopcloud/backups}"
TIMESTAMP="$(date +%Y%m%d%H%M%S)"
mkdir -p "${BACKUP_DIR}"

echo "[backup] creating local PostgreSQL dump placeholder at ${TIMESTAMP}"
touch "${BACKUP_DIR}/shopcloud-${TIMESTAMP}.sql.gz"

