#!/usr/bin/env bash
set -euo pipefail

SERVICES=(
  "http://localhost:8000/health"
  "http://localhost:8001/health"
  "http://localhost:8002/health"
  "http://localhost:8003/health"
)

for endpoint in "${SERVICES[@]}"; do
  echo "[health] checking ${endpoint}"
  curl --fail --silent "${endpoint}" >/dev/null
done

echo "[health] all configured endpoints are healthy"

