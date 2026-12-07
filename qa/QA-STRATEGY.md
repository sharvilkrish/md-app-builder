# QA strategy (template)
Scope · risks · test levels (unit, integration, API, E2E, a11y, performance) · environments (authorised only) · tools (Jest/Vitest, Playwright, Allure, axe-core, k6) · statuses (PASS/FAIL/BLOCKED/NOT RUN/NOT APPLICABLE) · traceability: Requirement → Code → Test → Result → Evidence. See `skills/qa-automation`.

## Allure reporting: what is handled and how

Every QA run (E2E, API, integration, and unit when QA is requested) must end with a saved Allure report. A run without a report is incomplete (status BLOCKED, never PASS).

**Command** (from the plugin root, any project):
```bash
scripts/validation/run-with-allure.sh <project-dir> [--no-open] [--install] [--runner playwright|vitest|jest] [-- runner args]
```

| Concern | How it is handled |
|---|---|
| Runner | Auto-detected: Playwright (`allure-playwright`), else Vitest (`allure-vitest`), else Jest (`allure-jest`). `--runner` overrides. |
| Dependencies | Adapter and `allure-commandline` are dev-only. If missing, the script stops with BLOCKED and the exact `npm install -D` command; `--install` does it for you. Java 8+ is required by the Allure CLI (checked). |
| Raw results | Written to `<project>/allure-results/` (cleaned at the start of each run). |
| HTML report | Generated to `<project>/allure-report/` even when tests fail (failures are what you most need to analyse). |
| Browser | Served with `allure open` (HTTP, because `file://` cannot load the report data) and opened automatically when a display exists. Skipped in CI (`CI=true`), headless shells or with `--no-open`; the script prints the command to open it manually. |
| Trends / flaky tests | The previous report's `history/` is copied into the new results, so Allure shows pass-rate, duration and retry trends across runs. |
| Archive | Each run is also copied to `<project>/allure-archive/<timestamp>/`, so earlier reports stay available for comparison and evidence. |
| Environment | `environment.properties` records runner, Node, OS, branch, commit and `TEST_ENV` (default `local`). No secrets or customer data. |
| Exit code | The test runner's exit code is preserved, so CI and hooks still fail on failing tests. |
| Output size | Only a summary line (totals), report path, archive path and log path are printed; the full log goes to a temp file. |
| Git | `allure-results/` and `allure-report/` are already in `.gitignore`; add `allure-archive/` to the project's `.gitignore` too. |
| CI | `templates/ci/.gitlab-ci.yml` archives `allure-results/` and `allure-report/` as artifacts (use `--no-open`; `CI=true` is detected). |

**What the report shows:** suites and test cases with steps, severity, epic/feature/story labels (add via the adapter's metadata API), screenshots/traces/video from Playwright on failure, retries, durations, categories of failures (product defect vs. broken test), the environment panel, and history trends.

**Still the test author's job:** add epic/feature/story/severity/test-ID labels and sanitized request/response attachments (see playbook §12). The script wires up reporting; it does not invent test metadata.
