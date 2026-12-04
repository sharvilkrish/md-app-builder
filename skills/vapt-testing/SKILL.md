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

## Token thrift
Do not read the whole audit prompt (1600 lines). Read only the sections for domains present in the code, by line range: discovery 105 · architecture 222 · attack surface 264 · authn 290 · authz 343 · tenant isolation 384–465 · ACCS 466 · API 494 · GraphQL 524 · webhooks 558 · SSRF 580 · injection 623 · secrets 663 · deps 709 · data 738 · client-side 815 · rate limiting 857 · business logic 886 · errors 911 · classification 1004 · evidence 1036 · severity 1082 · score 1118–1288 · report format 1318. Skip domains the app does not have and say NOT APPLICABLE.

## Rules of engagement
- Passive/static analysis by default. Active tests only against environments you are explicitly authorised to test; never production or shared environments; no destructive or aggressive scans there.
- Findings are evidence-based with `file:line`; classify CONFIRMED / PROBABLE / POTENTIAL / CONFIGURATION RISK / INFORMATIONAL / FALSE POSITIVE per the prompt.
- Never claim a control exists or a test passed without execution evidence. No secrets in reports.
- Use `${CLAUDE_PLUGIN_ROOT}/qa/VAPT-RISK-REGISTER.md` and `SECURITY-TEST-PLAN.md` as templates.
