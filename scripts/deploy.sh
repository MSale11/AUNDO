#!/usr/bin/env bash
set -euo pipefail

source "$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)/common.sh"

environment="${1:-}"
validate_environment "$environment" "$0"

if [[ "$environment" == production && "${CONFIRM_DEPLOY:-}" != production ]]; then
  printf 'Production deployment requires CONFIRM_DEPLOY=production.\n' >&2
  exit 1
fi

require_env_files
validate_url_safe_password "$ENV_DIR/.env.deploy" PRODUCTION_POSTGRES_PASSWORD
validate_url_safe_password "$ENV_DIR/.env.deploy" STAGING_POSTGRES_PASSWORD
require_env_value "$ENV_DIR/.env.deploy" ACME_EMAIL
require_env_value "$ENV_DIR/.env.deploy" CADDY_IP
validate_runtime_environment "$environment"
chmod 600 "$ENV_DIR/.env.deploy" "$ENV_DIR/.env.production" "$ENV_DIR/.env.staging"

compose config --quiet
if [[ "$environment" == production ]] && docker inspect sales-fce-production-postgres > /dev/null 2>&1; then
  compose up -d postgres-production
  wait_for_health sales-fce-production-postgres postgres-production 60
  "$script_dir/backup.sh" production
fi
compose up -d --build "app-$environment"
compose up -d caddy uptime-kuma
wait_for_health "sales-fce-$environment-app" "app-$environment" 60

printf 'Deployment for %s is healthy.\n' "$environment"
