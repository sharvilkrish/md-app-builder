# Hooks and CI

## Hooks (`hooks/hooks.json`)
Hooks fire from the moment a session loads the plugin, so each is narrow and cheap:
- **PostToolUse Edit|Write** → `scripts/validation/post-edit.sh`: syntax check (JS, JSON) of the edited file, only inside App Builder projects (an ancestor has `app.config.yaml`). No test suites.
- **PreToolUse Bash** → `scripts/validation/pre-commit.sh`: acts only on `git commit`; scans the staged diff for secrets (gitleaks if installed, else a built-in regex fallback) and blocks on findings without printing values.
- `scripts/validation/select-checks.sh` lists which checks the changed files warrant; full suites run in CI / before release.

## CI
`templates/ci/.gitlab-ci.yml`: unit tests, `npm audit --omit=dev`, GitLab SAST, secret detection, dependency scanning. Add Playwright/ZAP/k6 stages per `skills/qa-automation` for release gates.
