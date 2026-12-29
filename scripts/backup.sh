#!/usr/bin/env bash
set -euo pipefail

source "$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)/common.sh"

environments=("$@")
if (( ${#environments[@]} == 0 )); then
  environments=(staging production)
fi

for environment in "${environments[@]}"; do
  validate_environment "$environment" "$0"
done

require_env_files
backup_root="${BACKUP_DIR:-/var/backups/sales-fce}"
retention_days="${BACKUP_RETENTION_DAYS:-14}"

if [[ ! "$backup_root" =~ ^/[A-Za-z0-9._/-]+$ || "$backup_root" == *..* || "$backup_root" == / ]]; then
  printf 'BACKUP_DIR must be a safe absolute path.\n' >&2
  exit 1
fi
if [[ ! "$retention_days" =~ ^[0-9]+$ ]] || (( retention_days < 1 || retention_days > 3650 )); then
  printf 'BACKUP_RETENTION_DAYS must be between 1 and 3650.\n' >&2
  exit 1
fi

umask 077
mkdir -p "$backup_root"
chmod 700 "$backup_root"
timestamp="$(date -u +%Y%m%dT%H%M%SZ)"
current_destination=""

trap 'if [[ -n "$current_destination" && -d "$current_destination" ]]; then rm -rf -- "$current_destination"; fi' ERR

for environment in "${environments[@]}"; do
  current_destination="$backup_root/$environment/$timestamp"
  if [[ -e "$current_destination" ]]; then
    printf 'Backup destination already exists: %s\n' "$current_destination" >&2
    exit 1
  fi
  mkdir -p "$current_destination"

  compose exec -T "postgres-$environment" pg_dump -U postgres -d sales_fce -Fc > "$current_destination/database.dump"
  docker run --rm --user "$(id -u):$(id -g)" -v "sales-fce-$environment-uploads:/uploads:ro" -v "$current_destination:/backup" postgres:16-alpine tar -C /uploads -czf /backup/uploads.tar.gz .
  (cd "$current_destination" && sha256sum database.dump uploads.tar.gz > SHA256SUMS)
  chmod 600 "$current_destination/database.dump" "$current_destination/uploads.tar.gz" "$current_destination/SHA256SUMS"

  find "$backup_root/$environment" -mindepth 1 -maxdepth 1 -type d -name '????????T??????Z' -mtime "+$retention_days" -exec rm -rf -- {} +
  printf 'Backup for %s stored at %s\n' "$environment" "$current_destination"
  current_destination=""
done

trap - ERR
