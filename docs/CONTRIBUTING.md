# Contributing

- Branch from `main`: `feature/<topic>`. Merge via merge request with review; no direct pushes to `main`.
- Tag stable releases `vMAJOR.MINOR.PATCH`.
- **Version rule:** bump `version` in `.claude-plugin/plugin.json` on every release (users only update when it changes), or omit it entirely. Never set `version` in both `plugin.json` and the marketplace entry.
- Plugin `name` must equal the marketplace entry name. Never rename; use `displayName`.
- Keep skill descriptions short (they cost context every turn). Detail goes in supporting files.
- No `bin/`, no root `CLAUDE.md`, no secrets or tenant identifiers.
- Do not distribute locally modified framework code informally; change it here via merge request.
- Run `./scripts/validate-structure.sh` and `claude plugin validate .` before opening a merge request.
