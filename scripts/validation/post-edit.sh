#!/usr/bin/env bash
# PostToolUse(Edit|Write): cheap syntax check of the edited file, only inside App Builder projects.
# Never runs heavyweight suites. Exit 2 = report problem to Claude; otherwise silent.
input="$(cat)"
file="$(printf '%s' "$input" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{const j=JSON.parse(s);process.stdout.write(j.tool_input?.file_path||"")}catch{}})')"
[ -n "$file" ] && [ -f "$file" ] || exit 0
# only act within an App Builder project
d="$(dirname "$file")"; found=""
while [ "$d" != "/" ]; do [ -f "$d/app.config.yaml" ] && { found="$d"; break; }; d="$(dirname "$d")"; done
[ -n "$found" ] || exit 0
errf="$(mktemp)"; trap 'rm -f "$errf"' EXIT
case "$file" in
  */node_modules/*|*/dist/*) exit 0 ;;
  *.json) node -e 'JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"))' "$file" 2>"$errf" || { echo "Invalid JSON in $file: $(head -c 300 "$errf")" >&2; exit 2; } ;;
  *.js|*.mjs|*.cjs) node --check "$file" 2>"$errf" || { echo "Syntax error in $file: $(head -c 400 "$errf")" >&2; exit 2; } ;;
esac
exit 0
