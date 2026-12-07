# Changelog

## Unreleased
- QA/E2E runs now always produce an Allure report: `scripts/validation/run-with-allure.sh` runs Playwright/Vitest/Jest with the Allure adapter, generates `allure-report/`, keeps history for trends, archives each run, and opens it in the browser. `qa/QA-STRATEGY.md` documents what is covered and how.
- `/md-aio-cmd` can switch an app between Console workspaces (e.g. Stage/B2B/Production) via `scripts/aio-cli/switch-workspace.sh`: status/list, dry run, confirmed switch with `.aio`/`.env` backup and verification.

## 1.0.0
- Foundation: manifest, entry skills, alias installer, docs, structure validator.
- Knowledge skills and agents; `commerce-review` copied from the team's personal skill.
- Common framework templates (JS + Jest): association cache recovery, logging/redaction, tracing, errors, token refresh, config, auth.
- `/md-app-builder` workflow and project discovery scripts; `/md-aio-cmd` with code-enforced read-only DB guard and AIO CLI detection/redaction.
- QA, API testing, VAPT and Exchange readiness skills with the source playbooks split into references.
- Narrow hooks (post-edit syntax check, pre-commit secret scan) and GitLab CI template.
- Marketplace template in `dist-marketplace/`.
- Question handling: arguments and cwd auto-detection first, free text asked in plain chat, AskUserQuestion only for real choices.
- New application: starter kit is cloned and installed automatically once the target directory is verified safe.
- QA, API testing, VAPT, Exchange readiness and commerce-review are opt-in (explicit user request only); the default check is `npm test`.
