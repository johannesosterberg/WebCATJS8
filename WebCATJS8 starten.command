#!/bin/zsh
# Doppelklick startet WebCATJS8 auf dem Mac.
cd "$(dirname "$0")" || exit 1
PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
exec python3 server.py
