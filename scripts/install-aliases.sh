#!/usr/bin/env bash
# Installs thin personal skills so the team can type /md-app-builder and /md-aio-cmd
# without the plugin prefix. Aliases only delegate; all instructions stay in the plugin.
# Usage: install-aliases.sh [--force]   (HOME may be overridden for dry runs)
set -euo pipefail

FORCE=0
[ "${1:-}" = "--force" ] && FORCE=1
SKILLS_DIR="${HOME}/.claude/skills"

write_alias() {
  local name="$1" desc="$2" target="$3"
  local dir="${SKILLS_DIR}/${name}" file="${SKILLS_DIR}/${name}/SKILL.md"
  if [ -e "$file" ] && [ "$FORCE" -ne 1 ]; then
    if grep -q 'md-app-builder-alias' "$file" 2>/dev/null; then
      :  # our own alias: safe to refresh
    else
      echo "SKIP ${file}: exists and is not a md-app-builder alias (use --force to overwrite)" >&2
      return 0
    fi
  fi
  mkdir -p "$dir"
  cat > "$file" <<ALIAS
---
name: ${name}
description: ${desc}
disable-model-invocation: true
---
<!-- md-app-builder-alias: do not add instructions here -->
Invoke the Skill tool with skill "${target}" and pass along these arguments: \$ARGUMENTS
ALIAS
  echo "Installed ${file}"
}

write_alias "md-app-builder" "Alias for /md-app-builder:md-app-builder (create or audit an App Builder app)" "md-app-builder:md-app-builder"
write_alias "md-aio-cmd" "Alias for /md-app-builder:md-aio-cmd (AIO CLI and read-only DB operations)" "md-app-builder:md-aio-cmd"
echo "Done. Restart Claude Code or start a new session to pick up the aliases."
