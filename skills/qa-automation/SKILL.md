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

Stages: discover/plan (no broad code changes) → test foundations → critical business tests → security automation → performance & release gates → final audit (playbook §18).
