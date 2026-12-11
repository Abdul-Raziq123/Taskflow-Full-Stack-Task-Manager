#!/usr/bin/env bash
# Zero-fuss update script. Run on the server from the repo root:  bash deploy/deploy.sh
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$APP_DIR"

echo "==> Pulling latest code"
git pull --ff-only

echo "==> Backend: install production dependencies"
(cd server && npm ci --omit=dev)

echo "==> Frontend: install + build"
(cd client && npm ci && npm run build)

echo "==> Reloading API"
(cd server && pm2 startOrReload ecosystem.config.cjs --env production --update-env)
pm2 save

echo "==> Health check"
sleep 2
curl -fsS http://127.0.0.1:5000/api/health && echo
echo "Deploy complete."
