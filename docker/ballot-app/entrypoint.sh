#!/bin/sh

# Check if native modules need to be installed/rebuilt
if [ ! -d node_modules/mysql2 ] || [ ! -f node_modules/sharp/build/Release/sharp-linux*.node ]; then
  echo "Installing/rebuilding native modules..."
  npm install
  npm rebuild sharp mysql2
fi

# Start PM2
exec pm2-runtime start ecosystem.config.js --env docker


