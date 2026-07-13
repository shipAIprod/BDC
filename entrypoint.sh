#!/bin/sh
set -e

VAULT_SECRETS_FILE=/vault/secrets/config.env

if [ -f "$VAULT_SECRETS_FILE" ]; then
  . "$VAULT_SECRETS_FILE"
fi

if [ "$#" -gt 0 ]; then
  exec pm2-runtime start ecosystem.config.js "$@"
else
  exec pm2-runtime start ecosystem.config.js --env staging
fi
