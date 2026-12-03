#!/usr/bin/env bash
# Checks manifest and expected repository structure. Run from anywhere.
set -u
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
fail=0
err() { echo "FAIL: $*"; fail=1; }

[ -f .claude-plugin/plugin.json ] || err ".claude-plugin/plugin.json missing"
if [ -f .claude-plugin/plugin.json ]; then
  python3 -I - <<'PY' || fail=1
import json,sys
m=json.load(open('.claude-plugin/plugin.json'))
if m.get('name')!='md-app-builder': print('FAIL: plugin name must be md-app-builder'); sys.exit(1)
PY
fi
for d in skills agents hooks scripts templates qa docs examples dist-marketplace; do [ -d "$d" ] || err "directory $d missing"; done
[ -d bin ] && err "top-level bin/ is not allowed (use scripts/)"
[ -f CLAUDE.md ] && err "CLAUDE.md at plugin root is not loaded; remove it"
for s in md-app-builder md-aio-cmd; do [ -f "skills/$s/SKILL.md" ] || err "skills/$s/SKILL.md missing"; done
for f in README.md CHANGELOG.md .gitignore docs/INSTALLATION.md docs/CONTRIBUTING.md docs/TEAM-GUIDE.md docs/ARCHITECTURE.md docs/DEVELOPER-GUIDE.md docs/ROLLOUT.md docs/CI-AND-HOOKS.md hooks/hooks.json; do [ -f "$f" ] || err "$f missing"; done
for f in scripts/*.sh; do [ -x "$f" ] || err "$f not executable"; done
if git rev-parse --git-dir >/dev/null 2>&1; then
  git ls-files | grep -E '(^|/)(\.env|\.aio|.*\.p8|client_secret.*\.json)$' | grep -v 'env.dist' && err "secret-like file tracked in git"
fi
[ $fail -eq 0 ] && echo "OK: structure valid" || exit 1
