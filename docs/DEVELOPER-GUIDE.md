# Developer guide

1. `./scripts/validate-structure.sh`
2. `claude plugin validate .`
3. `claude --plugin-dir .` and run `/md-app-builder:md-app-builder`.

Add a skill: `skills/<name>/SKILL.md` with `name` and a tight `description`; use `disable-model-invocation: true` for side-effecting or rare skills; put long material in `references/`.
