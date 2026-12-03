#!/usr/bin/env bash
# Read-only AIO CLI inspection. Never assume flags: print the installed version and real help.
# Usage: detect.sh                 -> version + top-level help
#        detect.sh <subcommand...> -> help for that subcommand (e.g. detect.sh app deploy)
set -u
command -v aio >/dev/null 2>&1 || { echo "BLOCKED: aio CLI not installed"; exit 2; }
echo "aio version: $(aio --version 2>&1 | head -1)"
if [ $# -eq 0 ]; then aio --help 2>&1 | head -80; else aio "$@" --help 2>&1 | head -120; fi
