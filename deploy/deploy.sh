#!/bin/bash
# Run this every time you push CODE changes and want the live site to pick
# them up. Usage: bash deploy/deploy.sh
#
# NOTE: as of the "Save = live" change, the site no longer uses a static
# pre-rendered snapshot -- Passenger serves the whole domain dynamically from
# this Flask app (backend/passenger_wsgi.py), reading content straight from
# backend/content/*.json on every request. That means CONTENT edits made via
# /admin need no deploy step at all; this script is only for deploying
# CODE/template changes, and it's just a pull + restart, nothing to build or
# copy. (One-time prerequisite, if not already done: in cPanel's "Setup
# Python App", the app's URL must be set to "/" -- the domain root -- not
# "/admin", so this one app serves every route.)

HOST="xbwywwwcvd@tanaghomgardenia.org"
REMOTE_DIR="/home/xbwywwwcvd/tanaghom"

ssh "$HOST" bash << EOF
  set -e
  cd "$REMOTE_DIR"

  echo "--- Pulling latest changes ---"
  git pull origin master

  echo "--- Restarting the Passenger app ---"
  mkdir -p "$REMOTE_DIR/backend/tmp"
  touch "$REMOTE_DIR/backend/tmp/restart.txt"

  echo ""
  echo "Done. Visit https://tanaghomgardenia.org"
EOF
