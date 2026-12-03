#!/usr/bin/env bash
# Read-only. Usage: check-dir.sh <path>. Prints SAFE_NEW, SAFE_EMPTY or NONEMPTY (with listing). Never modifies anything.
set -u
p="${1:?path required}"
if [ ! -e "$p" ]; then
  parent="$(dirname "$p")"
  [ -d "$parent" ] && [ -w "$parent" ] && echo "SAFE_NEW: $p does not exist; parent writable" || { echo "BLOCKED: parent $parent missing or not writable"; exit 2; }
elif [ ! -d "$p" ]; then echo "BLOCKED: $p exists and is not a directory"; exit 2
elif [ -z "$(ls -A "$p")" ]; then echo "SAFE_EMPTY: $p"
else echo "NONEMPTY: $p contains $(ls -A "$p" | wc -l) entries (never overwrite without confirmation):"; ls -A "$p" | head -20; exit 3; fi
