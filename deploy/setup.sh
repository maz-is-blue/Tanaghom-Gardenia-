#!/bin/bash
# Run this ONCE to set up the server for the first time.
# Usage: bash deploy/setup.sh
#
# IMPORTANT one-time manual step this script can't do for you: in cPanel's
# "Setup Python App", create (or edit) the app with:
#   - App root:        tanaghom/backend
#   - App URL:          /   (the domain root -- NOT /admin)
#   - Startup file:     passenger_wsgi.py
#   - Application entry point: application
# This makes Passenger serve the ENTIRE site dynamically from this one Flask
# app -- public pages AND /admin -- reading content straight from
# backend/content/*.json on every request, so saving in the dashboard is
# immediately live with no separate build/publish/copy step.

HOST="xbwywwwcvd@tanaghomgardenia.org"
REPO="https://github.com/maz-is-blue/Tanaghom-Gardenia-"
REMOTE_DIR="/home/xbwywwwcvd/tanaghom"

ssh "$HOST" bash << EOF
  set -e

  echo "--- Cloning repository ---"
  git clone "$REPO" "$REMOTE_DIR"

  echo "--- Creating Python virtual environment ---"
  cd "$REMOTE_DIR"
  python3 -m venv backend/venv

  echo "--- Installing dependencies ---"
  backend/venv/bin/pip install --upgrade pip
  backend/venv/bin/pip install -r backend/requirements.txt

  echo "--- Restarting the Passenger app ---"
  mkdir -p "$REMOTE_DIR/backend/tmp"
  touch "$REMOTE_DIR/backend/tmp/restart.txt"

  echo ""
  echo "Setup complete (don't forget the cPanel Python App URL step above)."
  echo "Visit https://tanaghomgardenia.org"
EOF
