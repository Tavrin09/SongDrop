#!/bin/sh
# SongDrop for Linux (Bazzite, Steam Deck desktop mode, Ubuntu, Fedora, ...).
# Opens the TV in its own full-screen Chrome/Chromium/Edge window (also Flatpak); closing it stops SongDrop.
# Start it with:  sh linux/start.sh   (or double-click it if your file manager runs scripts)
cd "$(dirname "$0")/.." || exit 1
# Node.js from Homebrew (Bazzite) isn't on PATH when started from a file manager
for d in /home/linuxbrew/.linuxbrew/bin "$HOME/.linuxbrew/bin" "$HOME/.local/bin"; do
  [ -x "$d/node" ] && PATH="$d:$PATH"
done
if ! command -v node >/dev/null 2>&1; then
  echo
  echo "  Node.js is not installed."
  echo "  Bazzite:  brew install node      Ubuntu/Debian:  sudo apt install nodejs      Fedora:  sudo dnf install nodejs"
  echo
  exit 1
fi
exec node server.js --open
