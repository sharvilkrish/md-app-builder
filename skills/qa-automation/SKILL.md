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

Token thrift: run tests through `${CLAUDE_PLUGIN_ROOT}/scripts/validation/run-tests.sh <project> [jest args]` (summary + failures only; never paste full logs). Use `scripts/validation/select-checks.sh` to pick checks. Read playbook sections by line range (below), never the whole file. Report in a compact table, one line per check; skip evidence for PASS beyond the command run.

Playbook map (read with offset/limit): §1 goals 26 · §2 toolchain 82 · §3 discovery 160 · §4 structure 192 · §5 business E2E 226 · §6 admin UI 401 · §7 API 475 · §8 security 605 · §9 scans 767 · §10 performance 849 · §11 test data 948 · §12 Allure 988 · §13 CI 1065 · §14 risk register 1130 · §15 finding format 1199 · §16 smoke 1239 · §17 release checklist 1264 · §18 phases 1312. Skip §19–§21 (prompt/refs).

Stages: discover/plan (no broad code changes) → test foundations → critical business tests → security automation → performance & release gates → final audit (playbook §18).
