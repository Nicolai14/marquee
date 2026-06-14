#!/bin/sh
set -e

# Initialize database if not yet created
if [ ! -f /data/marquee.db ]; then
  echo "Initializing database..."
  node /app/node_modules/prisma/build/index.js db push --schema=/app/prisma/schema.prisma --skip-generate 2>/dev/null || \
  node /app/node_modules/prisma/build/index.js db push --schema=/app/prisma/schema.prisma 2>/dev/null || \
  echo "DB init skipped (demo mode)"
fi

exec node server.js
