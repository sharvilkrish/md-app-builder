---
name: vapt-testing
description: Source-code security audit and controlled VAPT for App Builder + ACCS apps: tenant isolation, auth, SSRF, injection, secrets, security score /10.
disable-model-invocation: true
---

# VAPT

**Opt-in only.** Run this only when the user's prompt explicitly asks for it. Never as a default step of generation, audit or review; the default check is `npm test`.

Two inputs, read on demand:
- `references/vapt-audit-prompt.md` — real-code security audit prompt (discovery, auth, authz, multi-tenant isolation matrix, ACCS, API/GraphQL, webhooks, SSRF, injection, secrets, deps, data, errors, threat model, source-to-sink, finding classification, security score).
- Playbook §8–§9, §14–§15 (`${CLAUDE_PLUGIN_ROOT}/skills/qa-automation/references/playbook.md`) — rules of engagement, domains, scans (Semgrep, Trivy, OSV, Gitleaks, ZAP), risk register, severity and finding format.

## Rules of engagement
- Passive/static analysis by default. Active tests only against environments you are explicitly authorised to test; never production or shared environments; no destructive or aggressive scans there.
- Findings are evidence-based with `file:line`; classify CONFIRMED / PROBABLE / POTENTIAL / CONFIGURATION RISK / INFORMATIONAL / FALSE POSITIVE per the prompt.
- Never claim a control exists or a test passed without execution evidence. No secrets in reports.
- Use `${CLAUDE_PLUGIN_ROOT}/qa/VAPT-RISK-REGISTER.md` and `SECURITY-TEST-PLAN.md` as templates.
