# Developer guide

1. `./scripts/validate-structure.sh`
2. `claude plugin validate .`
3. `claude --plugin-dir .` and run `/md-app-builder:md-app-builder`.

Add a skill: `skills/<name>/SKILL.md` with `name` and a tight `description`; use `disable-model-invocation: true` for side-effecting or rare skills; put long material in `references/`.

## Starter-kit cleanup (new applications)
`scripts/project-discovery/cleanup-starter-kit.js` runs right after the starter kit is cloned and installed.
- Dry run by default; `--apply` backs up every file it removes or rewrites to a directory outside the project.
- Replaces the starter's name/id/description/version, removes the ERP sample events, the webhook, the sample actions
  and tests, Adobe's community files, and the `origin` remote that points at Adobe's repo. Keeps LICENSE/COPYRIGHT and
  the upstream "do not delete" `starter-kit/info` action.
- `--check [--config-placement admin-ui|business-config]` lists leftovers and exits 1 until the project is `CLEAN`.
  It also scans the generated manifest, which the starter ships with its old name: regenerate with
  `npx aio-commerce-lib-app generate all` after cleanup.
- Tests: `npm test` in the plugin repo (`cleanup-starter-kit.test.js`, built from `fixtures/starter-kit`, a trimmed copy
  of the real starter files).
