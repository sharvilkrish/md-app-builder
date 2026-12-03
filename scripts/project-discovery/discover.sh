#!/usr/bin/env bash
# Read-only App Builder project discovery. Usage: discover.sh [project-dir]. Prints facts; never prints secret values.
set -u
d="${1:-.}"; cd "$d" || { echo "BLOCKED: cannot cd to $d"; exit 2; }
echo "== project: $(pwd)"
for f in app.config.yaml app.commerce.config.ts app.commerce.config.js ext.config.yaml env.dist package.json .gitlab-ci.yml README.md LICENSE .gitignore; do
  [ -e "$f" ] && echo "found: $f" || echo "missing: $f"
done
echo "== ext.config.yaml files"; find . -name ext.config.yaml -not -path './node_modules/*' -not -path './dist/*' 2>/dev/null
echo "== actions.config.yaml files"; find . -name 'actions.config.yaml' -not -path './node_modules/*' -not -path './dist/*' 2>/dev/null
echo "== auth flags (file:line)"; grep -rnE 'require-adobe-auth|include-ims-credentials' --include='*.yaml' --include='*.yml' . 2>/dev/null | grep -v node_modules | grep -v '/dist/' | head -60
echo "== @adobe deps"; [ -f package.json ] && node -e 'const p=require("./package.json");const a={...p.dependencies,...p.devDependencies};for(const k of Object.keys(a).filter(k=>k.startsWith("@adobe/")).sort())console.log(k,a[k])' 2>/dev/null
echo "== installed versions"; for m in aio-commerce-lib-config aio-commerce-lib-app aio-lib-state aio-lib-files; do [ -f node_modules/@adobe/$m/package.json ] && echo "$m $(node -p 'require("./node_modules/@adobe/'$m'/package.json").version')"; done
echo "== framework markers"; grep -rlE 'ensureFreshAssociation|purgeStaleCache|refresh-association-cache' --include='*.js' --include='*.ts' --include='*.yaml' . 2>/dev/null | grep -v node_modules | head
echo "== tracked secret-like files"; git ls-files 2>/dev/null | grep -E '(^|/)(\.env|\.aio|.*\.p8|credentials.*\.json)$' | grep -v env.dist
echo "== aio cli"; command -v aio >/dev/null && aio --version || echo "aio not installed"
