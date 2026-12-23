# Ensure our Docker env vars are properly prepared before starting Next.js.
if [ ! -f .env.local ]; then
  node ./scripts/prepare-docker-env-vars.mjs
fi

# Map server stack traces through the source maps built by serverSourceMaps.
export NODE_OPTIONS="${NODE_OPTIONS:+$NODE_OPTIONS }--enable-source-maps"

exec /app/go/node_modules/.bin/next start
