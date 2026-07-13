#!/bin/sh

# Check if native modules need to be installed/rebuilt.
# sharp <0.32 ships its native binding at node_modules/sharp/build/Release/;
# sharp >=0.32 moved prebuilts to the platform-specific node_modules/@img/sharp-*
# packages. Check both so this doesn't false-negative (report "missing" when
# the module is actually present under the newer layout, or vice versa).
sharp_native_present=false
if ls node_modules/sharp/build/Release/sharp-linux*.node >/dev/null 2>&1 || \
   ls node_modules/@img/sharp-*/lib/*.node >/dev/null 2>&1; then
  sharp_native_present=true
fi

if [ ! -d node_modules/mysql2 ] || [ "$sharp_native_present" = false ]; then
  echo "Installing/rebuilding native modules..."
  npm install
  npm rebuild sharp mysql2
fi

# Start PM2
exec pm2-runtime start ecosystem.config.js --env docker


