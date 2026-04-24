#!/usr/bin/env bash
set -euo pipefail

echo "[security] open ports"
ss -tulpn || true
echo "[security] failed ssh attempts"
grep "Failed password" /var/log/auth.log || true

