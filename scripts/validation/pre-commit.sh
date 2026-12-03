#!/usr/bin/env bash
# PreToolUse(Bash): before `git commit`, scan the staged diff for secrets. Blocks (exit 2) on findings.
# Matches only commit commands; everything else passes instantly.
input="$(cat)"
cmd="$(printf '%s' "$input" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{process.stdout.write(JSON.parse(s).tool_input?.command||"")}catch{}})')"
printf '%s' "$cmd" | grep -Eq '(^|[;&|[:space:]])git[[:space:]]+([^;&|]*[[:space:]])?commit([[:space:]]|$)' || exit 0
git rev-parse --git-dir >/dev/null 2>&1 || exit 0
if command -v gitleaks >/dev/null 2>&1; then
  out="$(gitleaks protect --staged --redact --no-banner 2>&1)" || { echo "Secret scan (gitleaks) failed on staged changes:
$out" >&2; exit 2; }
  exit 0
fi
# Fallback: regex scan of added lines (values are never printed).
hits="$(git diff --cached -U0 --no-color | grep -E '^\+' | grep -Ev '^\+\+\+' | grep -nEi \
 -e '-----BEGIN [A-Z ]*PRIVATE KEY-----' \
 -e 'AKIA[0-9A-Z]{16}' \
 -e 'eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}' \
 -e '(client_secret|api[_-]?key|secret|password|token)["'"'"']? *[:=] *["'"'"'][A-Za-z0-9/+_=.-]{16,}["'"'"']' | cut -d: -f1 | tr '\n' ' ')"
files="$(git diff --cached --name-only | grep -E '(^|/)(\.env|\.aio|.*\.p8|credentials.*\.json|client_secret.*\.json)$' | grep -v 'env.dist')"
if [ -n "$hits" ] || [ -n "$files" ]; then
  echo "Commit blocked: possible secret in staged changes (diff lines: ${hits:-none}; files: ${files:-none}). Values not shown. Remove or rotate, then retry. Install gitleaks for a fuller scan." >&2
  exit 2
fi
exit 0
