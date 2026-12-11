#!/bin/sh
# SongDrop for Mac. Double-click this file in Finder (the first time: right-click > Open).
# Opens the TV in its own full-screen Chrome/Edge window; closing it stops SongDrop. Without Chrome/Edge: your normal browser.
cd "$(dirname "$0")/.." || exit 1
# Finder starts this without your shell's PATH: add the usual Node.js places (installer, Homebrew on Apple silicon and Intel)
PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
if ! command -v node >/dev/null 2>&1; then
  echo
  echo "  Node.js is not installed."
  echo "  Download the LTS version from https://nodejs.org (or: brew install node), then double-click this file again."
  echo
  open https://nodejs.org
  exit 1
fi
node server.js --open
