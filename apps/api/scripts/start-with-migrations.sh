#!/bin/sh
# Applies pending database migrations, then starts the API.
# Used where the host has no separate pre-deploy step (Render's free plan).
set -e

npm run db:deploy
exec node dist/main
