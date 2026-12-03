#!/usr/bin/env bash
# Prints which checks to run for the changed files (deterministic; avoids full suites after small edits).
# Usage: select-checks.sh [git-ref]   (default: working tree + staged vs HEAD)
ref="${1:-HEAD}"
files="$( (git diff --name-only "$ref" 2>/dev/null; git ls-files --others --exclude-standard) | sort -u)"
[ -n "$files" ] || { echo "no changes"; exit 0; }
has() { printf '%s\n' "$files" | grep -Eq "$1"; }
has '\.(js|ts|mjs|cjs)$' && echo "lint+typecheck: changed JS/TS"
has '(^|/)(src|actions|lib)/.*\.(js|ts)$' && echo "tests: related unit tests only"
has '(ext|app|actions)\.config\.yaml|app\.commerce\.config' && echo "config: re-run auth-flag review (require-adobe-auth/include-ims-credentials)"
has 'package(-lock)?\.json' && echo "deps: npm audit --omit=dev, OSV/Trivy"
has 'web-src/' && echo "ui: component tests; axe-core on changed screens"
has '(association|commerce-instance)' && echo "association: run association tests"
has '\.(env|pem|key|p8)$|(^|/)\.env' && echo "WARNING: secret-like file changed; run secret scan"
echo "full suite + scans: CI / before release only"
