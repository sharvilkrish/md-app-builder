---
name: qa-automation
description: Plan and run QA for an App Builder app (unit, integration, browser E2E, a11y, performance) with evidence-based reporting and Allure. Select checks from changed files.
disable-model-invocation: true
---

# QA automation

**Opt-in only.** Run this only when the user's prompt explicitly asks for it. Never as a default step of generation, audit or review; the default check is `npm test`.

Source of requirements: `references/playbook.md` (full playbook; read the section you need, not the whole file). Templates: `${CLAUDE_PLUGIN_ROOT}/qa/`.

Statuses — exactly five: `PASS`, `FAIL`, `BLOCKED`, `NOT RUN`, `NOT APPLICABLE`. A test is never PASS because it was generated or a mock passed; mocks are not proof of ACCS integration.

Traceability: Requirement → Application code → Test case → Execution result → Evidence.

Toolchain (free): Jest/Vitest, Playwright, Allure, Spectral, OWASP ZAP, Semgrep CE, Trivy, OSV-Scanner, Gitleaks, k6, axe-core. Keep test tooling out of production dependencies.

Execution model (when QA is requested): after code changes → targeted lint/type/related tests; after feature → feature tests; before commit → staged checks + secret scan; CI/merge → full suite + scans + report; before Exchange/release → full checklist and evidence pack. Select checks from changed files; do not run the whole suite after every edit.

**Allure report is mandatory for every QA run (E2E, API, integration, unit when QA was requested).** Run tests through `${CLAUDE_PLUGIN_ROOT}/scripts/validation/run-with-allure.sh <project> [-- runner args]`: it auto-detects Playwright/Vitest/Jest, writes `allure-results/`, generates `allure-report/`, keeps history for trends, archives a copy in `allure-archive/<timestamp>/`, and opens the report in the browser (use `--no-open` in CI/headless; `--install` adds missing dev dependencies). A QA result without a generated report is not complete: report BLOCKED with the reason (e.g. no Java, missing adapter) instead of PASS. Always tell the user the report path. Details and coverage: `${CLAUDE_PLUGIN_ROOT}/qa/QA-STRATEGY.md`.

Token thrift: the script prints only a summary and report paths; plain `run-tests.sh <project> [jest args]` is for the default `npm test` check only (summary + failures; never paste full logs). Use `scripts/validation/select-checks.sh` to pick checks. Read playbook sections by line range (below), never the whole file. Report in a compact table, one line per check; skip evidence for PASS beyond the command run.

Playbook map (read with offset/limit): §1 goals 26 · §2 toolchain 82 · §3 discovery 160 · §4 structure 192 · §5 business E2E 226 · §6 admin UI 401 · §7 API 475 · §8 security 605 · §9 scans 767 · §10 performance 849 · §11 test data 948 · §12 Allure 988 · §13 CI 1070 · §14 risk register 1135 · §15 finding format 1204 · §16 smoke 1244 · §17 release checklist 1269 · §18 phases 1317. Skip §19–§21 (prompt/refs).

Stages: discover/plan (no broad code changes) → test foundations → critical business tests → security automation → performance & release gates → final audit (playbook §18).
