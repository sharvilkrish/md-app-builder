#!/usr/bin/env bash
# Switch an App Builder app to another Console workspace (rewrites .aio and AIO_runtime_* in .env).
# Usage: switch-workspace.sh <app-dir>                       -> status: current selection + available workspaces (read-only)
#        switch-workspace.sh <app-dir> <workspace>           -> dry run: prints what would run, changes nothing
#        switch-workspace.sh <app-dir> <workspace> --confirm -> backs up .aio/.env, switches, verifies
# Run only after the user has seen the dry run and confirmed. Output is redacted; secrets are never printed.
set -u
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REDACT="$HERE/redact.sh"
command -v aio >/dev/null 2>&1 || { echo "BLOCKED: aio CLI not installed"; exit 2; }
APP="${1:-}"; WS="${2:-}"; CONFIRM="${3:-}"
[ -n "$APP" ] && [ -f "$APP/app.config.yaml" ] || { echo "BLOCKED: first argument must be an App Builder app dir (app.config.yaml)"; exit 2; }
cd "$APP" || exit 2
[ "$CONFIRM" = "" ] || [ "$CONFIRM" = "--confirm" ] || { echo "BLOCKED: unknown option $CONFIRM"; exit 2; }

# Read non-secret facts from files (never echo whole files).
file_ws()  { [ -f .aio ] && python3 -I -c 'import json;print(json.load(open(".aio"))["project"]["workspace"]["name"])' 2>/dev/null; }
env_ns()   { [ -f .env ] && grep -E '^AIO_runtime_namespace=' .env | head -1 | cut -d= -f2-; }
show() { echo "Local files : .aio workspace=$(file_ws || echo '?')  .env namespace=$(env_ns || echo '?')"; echo "CLI context :"; aio console where 2>&1 | "$REDACT"; }

if [ -z "$WS" ]; then
  show; echo; echo "Available workspaces:"; aio console workspace list 2>&1 | "$REDACT"; exit 0
fi

# Validate the target exists (exact, case-sensitive name).
aio console workspace list --json 2>/dev/null | python3 -I -c '
import json,sys
ws=sys.argv[1]
try: names=[w["name"] for w in json.load(sys.stdin)]
except Exception: sys.exit(3)
sys.exit(0 if ws in names else 4)' "$WS"
case $? in
  0) ;;
  4) echo "BLOCKED: workspace \"$WS\" not found. Run without a workspace name to list them."; exit 2 ;;
  *) echo "BLOCKED: could not list workspaces (not logged in? run aio login)"; exit 2 ;;
esac

CMD=(aio app use --workspace "$WS" --merge --no-input)
if [ "$CONFIRM" != "--confirm" ]; then
  echo "DRY RUN - nothing changed."; show
  echo; echo "Would back up .aio and .env, then run: ${CMD[*]}"
  echo "Rewrites: .aio (workspace, credentials) and AIO_runtime_* in .env. Does not touch .env.secrets. Does not deploy."
  echo "Re-run with --confirm after the user approves."; exit 0
fi

BK="$(mktemp -d "${TMPDIR:-/tmp}/aio-ws-backup.XXXXXX")" && chmod 700 "$BK" || exit 1
for f in .aio .env; do [ -f "$f" ] && cp -p "$f" "$BK/"; done
sed -E 's/=.*//' .env 2>/dev/null | sort > "$BK/env.keys"
echo "Backup: $BK (contains secrets; delete when done)"
"${CMD[@]}" 2>&1 | "$REDACT" | tail -15

rc=0
[ "$(file_ws)" = "$WS" ] || { echo "FAIL: .aio workspace is \"$(file_ws)\", expected \"$WS\""; rc=1; }
want="$(echo "$WS" | tr 'A-Z' 'a-z' | tr -c 'a-z0-9\n' '-')"
case "$(env_ns)" in *"$want"*) ;; *) echo "WARN: .env namespace \"$(env_ns)\" does not contain \"$want\" - check manually"; rc=1;; esac
sed -E 's/=.*//' .env | sort | diff -q "$BK/env.keys" - >/dev/null || echo "NOTE: .env key set changed (diff of key names only: $(sed -E 's/=.*//' .env | sort | diff "$BK/env.keys" - | grep '^[<>]' | tr '\n' ' '))"
echo; show
echo; echo "Next: verify service subscriptions in Developer Console and .env.secrets for \"$WS\"; deploy is a separate confirmed step."
exit $rc
