#!/bin/sh
set -e

VAULT_SECRETS_FILE=/vault/secrets/config.env

if [ -f "$VAULT_SECRETS_FILE" ]; then
  . "$VAULT_SECRETS_FILE"
fi

exec pm2-runtime start ecosystem.config.js --env staging
