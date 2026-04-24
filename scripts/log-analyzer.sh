#!/usr/bin/env bash
set -euo pipefail

LOG_FILE="${1:-/var/log/nginx/access.log}"
echo "[logs] scanning ${LOG_FILE}"
grep -E " 5[0-9]{2} " "${LOG_FILE}" || true

