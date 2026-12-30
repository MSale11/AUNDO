#!/usr/bin/env bash
set -euo pipefail

environment="${1:-}"
release_sha="${2:-}"

case "$environment" in
  staging|production) ;;
  *)
    printf 'Usage: %s <staging|production> <full-commit-sha>\n' "$0" >&2
    exit 1
    ;;
esac

if [[ ! "$release_sha" =~ ^[0-9a-f]{40}$ ]]; then
  printf 'A full lowercase commit SHA is required.\n' >&2
  exit 1
fi
if [[ "$environment" == production && "${CONFIRM_DEPLOY:-}" != production ]]; then
  printf 'Production deployment requires CONFIRM_DEPLOY=production.\n' >&2
  exit 1
fi

: "${DEPLOY_HOST:?DEPLOY_HOST must be set}"
: "${DEPLOY_USER:?DEPLOY_USER must be set}"
: "${DEPLOY_PATH:?DEPLOY_PATH must be set}"
: "${SSH_KEY_PATH:?SSH_KEY_PATH must be set}"
: "${KNOWN_HOSTS_PATH:?KNOWN_HOSTS_PATH must be set}"

if [[ ! "$DEPLOY_HOST" =~ ^[A-Za-z0-9.-]+$ || ! "$DEPLOY_USER" =~ ^[A-Za-z0-9._-]+$ ]]; then
  printf 'DEPLOY_HOST or DEPLOY_USER has an invalid format.\n' >&2
  exit 1
fi
if [[ ! "$DEPLOY_PATH" =~ ^/[A-Za-z0-9._/-]+$ || "$DEPLOY_PATH" == *..* || "$DEPLOY_PATH" == / ]]; then
  printf 'DEPLOY_PATH must be a safe absolute path.\n' >&2
  exit 1
fi
if [[ ! -r "$SSH_KEY_PATH" || ! -r "$KNOWN_HOSTS_PATH" ]]; then
  printf 'SSH key and known-hosts file must be readable.\n' >&2
  exit 1
fi

DEPLOY_PATH="${DEPLOY_PATH%/}"
DEPLOY_PORT="${DEPLOY_PORT:-22}"
if [[ ! "$DEPLOY_PORT" =~ ^[0-9]+$ ]]; then
  printf 'DEPLOY_PORT must be numeric.\n' >&2
  exit 1
fi

git cat-file -e "$release_sha^{commit}"
release_dir="$DEPLOY_PATH/releases/$release_sha"
ssh_base=(ssh -i "$SSH_KEY_PATH" -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes -o UserKnownHostsFile="$KNOWN_HOSTS_PATH" -p "$DEPLOY_PORT" "$DEPLOY_USER@$DEPLOY_HOST")

"${ssh_base[@]}" "mkdir -p '$release_dir' '$DEPLOY_PATH/shared'"
git archive "$release_sha" | "${ssh_base[@]}" "tar -x -C '$release_dir'"
"${ssh_base[@]}" "if [ -e '$DEPLOY_PATH/current' ] && [ ! -L '$DEPLOY_PATH/current' ]; then printf 'Current path is not a symlink.\n' >&2; exit 1; fi; ln -sfn '$release_dir' '$DEPLOY_PATH/current' && cd '$DEPLOY_PATH/current' && CONFIRM_DEPLOY='${CONFIRM_DEPLOY:-}' ENV_DIR='$DEPLOY_PATH/shared' ./scripts/deploy.sh '$environment'"
