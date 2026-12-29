#!/usr/bin/env bash
set -euo pipefail

script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
repo_root="$(cd -- "$script_dir/.." && pwd)"
export ENV_DIR="${ENV_DIR:-$repo_root}"
export COMPOSE_FILE="${COMPOSE_FILE:-$repo_root/compose.production.yaml}"

compose() {
  docker compose --env-file "$ENV_DIR/.env.deploy" -f "$COMPOSE_FILE" "$@"
}

validate_environment() {
  case "${1:-}" in
    staging|production) ;;
    *)
      printf 'Usage: %s <staging|production>\n' "$2" >&2
      return 1
      ;;
  esac
}

require_env_files() {
  local file
  for file in .env.deploy .env.production .env.staging; do
    if [[ ! -r "$ENV_DIR/$file" ]]; then
      printf 'Missing readable environment file: %s\n' "$ENV_DIR/$file" >&2
      return 1
    fi
  done
}

read_env_value() {
  local file="$1"
  local key="$2"
  local value
  value="$(sed -n "s/^${key}=//p" "$file" | tail -n 1)"
  value="${value%\"}"
  value="${value#\"}"
  printf '%s' "$value"
}

require_env_value() {
  local file="$1"
  local key="$2"
  local value
  value="$(read_env_value "$file" "$key")"
  if [[ -z "$value" || "$value" == change-me* || "$value" == *replace-with* ]]; then
    printf 'Required environment value is missing or a placeholder: %s in %s\n' "$key" "$file" >&2
    return 1
  fi
}

validate_url_safe_password() {
  local file="$1"
  local key="$2"
  local value
  require_env_value "$file" "$key"
  value="$(read_env_value "$file" "$key")"
  if [[ ! "$value" =~ ^[A-Za-z0-9_-]{16,128}$ ]]; then
    printf '%s must contain 16-128 URL-safe characters.\n' "$key" >&2
    return 1
  fi
}

validate_runtime_environment() {
  local environment="$1"
  local file="$ENV_DIR/.env.$environment"
  local domain_key
  local expected_url
  local auth_secret
  local key

  if [[ "$environment" == production ]]; then
    domain_key=PRODUCTION_DOMAIN
  else
    domain_key=STAGING_DOMAIN
  fi

  for key in APP_URL TRUSTED_PROXIES BETTER_AUTH_SECRET ADMIN_EMAIL ADMIN_PASSWORD MOLLIE_API_KEY MOLLIE_WEBHOOK_SECRET SMTP_USER SMTP_PASSWORD MAIL_FROM; do
    require_env_value "$file" "$key"
  done

  if [[ "$(read_env_value "$file" ALLOW_MOCK_SERVICES)" != false ]]; then
    printf 'ALLOW_MOCK_SERVICES must be false in %s.\n' "$file" >&2
    return 1
  fi
  if [[ "$(read_env_value "$file" PAYMENT_PROVIDER)" != mollie ]]; then
    printf 'PAYMENT_PROVIDER must be mollie in %s.\n' "$file" >&2
    return 1
  fi
  if [[ "$(read_env_value "$file" MAIL_TRANSPORT)" != smtp ]]; then
    printf 'MAIL_TRANSPORT must be smtp in %s.\n' "$file" >&2
    return 1
  fi
  if [[ -n "$(read_env_value "$file" MOCK_MAIL_OUTBOX_PATH)" ]]; then
    printf 'MOCK_MAIL_OUTBOX_PATH must be empty in %s.\n' "$file" >&2
    return 1
  fi
  auth_secret="$(read_env_value "$file" BETTER_AUTH_SECRET)"
  if (( ${#auth_secret} < 32 )); then
    printf 'BETTER_AUTH_SECRET must contain at least 32 characters.\n' >&2
    return 1
  fi

  expected_url="https://$(read_env_value "$ENV_DIR/.env.deploy" "$domain_key")"
  if [[ "$(read_env_value "$file" APP_URL)" != "$expected_url" ]]; then
    printf 'APP_URL in %s must equal %s.\n' "$file" "$expected_url" >&2
    return 1
  fi
  if [[ "$(read_env_value "$file" TRUSTED_PROXIES)" != "$(read_env_value "$ENV_DIR/.env.deploy" CADDY_IP)" ]]; then
    printf 'TRUSTED_PROXIES in %s must equal CADDY_IP.\n' "$file" >&2
    return 1
  fi
}

wait_for_health() {
  local container="$1"
  local service="$2"
  local attempts="${3:-60}"
  local attempt
  local status

  for ((attempt = 1; attempt <= attempts; attempt += 1)); do
    status="$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' "$container")"
    if [[ "$status" == healthy ]]; then
      return 0
    fi
    if [[ "$status" == exited || "$status" == dead || "$status" == removing ]]; then
      compose logs --no-color --tail=100 "$service" >&2
      return 1
    fi
    sleep 2
  done

  compose logs --no-color --tail=100 "$service" >&2
  printf 'Timed out waiting for healthy container: %s\n' "$container" >&2
  return 1
}
