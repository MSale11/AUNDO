#!/usr/bin/env bash
set -euo pipefail

source "$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)/common.sh"

environment="${1:-}"
backup_directory="${2:-}"
validate_environment "$environment" "$0"

if [[ "${CONFIRM_RESTORE:-}" != "$environment" || "${RESTORE_ALLOW_DESTRUCTIVE:-}" != true ]]; then
  printf 'Restore requires CONFIRM_RESTORE=%s and RESTORE_ALLOW_DESTRUCTIVE=true.\n' "$environment" >&2
  exit 1
fi
if [[ ! "$backup_directory" =~ ^/[A-Za-z0-9._/-]+$ || "$backup_directory" == *..* || "$backup_directory" == / ]]; then
  printf 'Backup directory must be a safe absolute path.\n' >&2
  exit 1
fi
backup_directory="${backup_directory%/}"

require_env_files
for filename in database.dump uploads.tar.gz SHA256SUMS; do
  if [[ ! -r "$backup_directory/$filename" ]]; then
    printf 'Missing readable backup file: %s\n' "$backup_directory/$filename" >&2
    exit 1
  fi
done
(
  cd "$backup_directory"
  sha256sum -c SHA256SUMS
)

database_name="${RESTORE_DATABASE_NAME:-sales_fce}"
uploads_volume="${RESTORE_UPLOADS_VOLUME:-sales-fce-$environment-uploads}"
if [[ ! "$database_name" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]]; then
  printf 'RESTORE_DATABASE_NAME is invalid.\n' >&2
  exit 1
fi
if [[ ! "$uploads_volume" =~ ^[A-Za-z0-9][A-Za-z0-9_.-]*$ ]]; then
  printf 'RESTORE_UPLOADS_VOLUME is invalid.\n' >&2
  exit 1
fi

compose stop "app-$environment"
compose up -d "postgres-$environment"
wait_for_health "sales-fce-$environment-postgres" "postgres-$environment" 60

compose exec -T "postgres-$environment" psql -U postgres -d postgres -v ON_ERROR_STOP=1 -c "DROP DATABASE IF EXISTS $database_name WITH (FORCE);" -c "CREATE DATABASE $database_name;"
compose exec -T "postgres-$environment" pg_restore -U postgres -d "$database_name" --no-owner --exit-on-error - < "$backup_directory/database.dump"

docker volume create "$uploads_volume" > /dev/null
docker run --rm -v "$uploads_volume:/restore" -v "$backup_directory:/backup:ro" -e ARCHIVE=/backup/uploads.tar.gz postgres:16-alpine sh -c 'rm -rf /tmp/restore-new && mkdir /tmp/restore-new && tar -xzf "$ARCHIVE" -C /tmp/restore-new && find /restore -mindepth 1 -maxdepth 1 -exec rm -rf -- {} + && cp -a /tmp/restore-new/. /restore/'

printf 'Restore for %s completed. Database: %s; uploads volume: %s. The app remains stopped pending verification.\n' "$environment" "$database_name" "$uploads_volume"
