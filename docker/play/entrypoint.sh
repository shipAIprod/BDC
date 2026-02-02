#!/bin/sh
set -e

# Navigate to workspace root
cd /usr/src/app/views/spas

# Check if workspace node_modules exists and has key dependencies
if [ ! -d "node_modules" ] || [ ! -d "node_modules/@sentry" ] || [ ! -d "node_modules/vuedraggable" ]; then
  echo "Installing workspace dependencies (this may take a few minutes)..."
  yarn install --frozen-lockfile || yarn install
  echo "Dependencies installed successfully!"
fi

# Fix Sentry internal dependencies if missing (workaround for Sentry 6.x peer deps)
if [ -d "node_modules/@sentry/vue" ] && [ ! -d "node_modules/@sentry-internal/browser-utils" ]; then
  echo "Installing Sentry internal dependencies..."
  yarn add -W @sentry-internal/browser-utils @sentry-internal/feedback @sentry-internal/replay @sentry-internal/replay-canvas --ignore-workspace-root-check || true
fi

# Add vuedraggable if missing
if [ ! -d "node_modules/vuedraggable" ]; then
  echo "Installing vuedraggable..."
  yarn add -W vuedraggable || true
fi

# Navigate to play project
cd projects/play

# Start Vue CLI dev server
exec yarn serve --port 8081 --host 0.0.0.0

