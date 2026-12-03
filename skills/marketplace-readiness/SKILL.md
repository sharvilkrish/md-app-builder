---
name: marketplace-readiness
description: Assess an App Builder app for Adobe Exchange Marketplace readiness against the 22-item checklist with code evidence and an evidence pack. Read-only phase first.
disable-model-invocation: true
---

# Marketplace readiness

**Opt-in only.** Run this only when the user's prompt explicitly asks for it. When asked, keep the audit read-only and run only the commands the checklist needs (e.g. `npm audit` only if the user wants item H verified).

## How to ask (applies to every question in this skill)
- **Arguments first:** read `$ARGUMENTS` (e.g. `/path/to/app audit`) and skip any question it already answers.
- **Auto-detect first:** if the current directory contains `app.config.yaml`, propose it ("Found an App Builder app at <path>. Use it?") as a yes/no choice instead of asking for a path.
- **Free text goes in plain chat:** if the app path is not in `$ARGUMENTS` or the cwd, ask for it as a normal message and wait. Do not use AskUserQuestion for it.

Two responsibilities: **technical compliance** (auth, security, APIs, errors, caching, tenant isolation, dependencies) and **submission evidence** (video, payloads, logs, certificates, docs, maintenance plan).

Run the audit using `references/exchange-audit-prompt.md` (areas A–J, Phase 1 read-only, Phase 2 after approval) and `references/checklist-22.md`. Also run `commerce-review` for Adobe's own review rules.

## Rules
- Every finding cites `file:line`. Anything not verifiable from code → `UNVERIFIED (needs manual/deploy test)`; never assert it.
- Phase 1 is read-only: no edits, commits or deploys before approval.
- No secrets, tokens, org IDs or customer data in any output or evidence file.
- If a previous checklist answer contradicts the code, the code wins; report the contradiction.
- Never mark an item verified when it needs deployment evidence, screenshots, certificates or manual review.

## Output (Phase 1)
1. Table: item → READY / NEEDS CODE / NEEDS EVIDENCE / NEEDS DOC → one-line reason.
2. Ranked rejection blockers (critical→minor): file:line, why Adobe rejects it, smallest fix.
3. Manual-work list with exact capture steps and which `Errors-*`, `Token-*`, `TraceLogging-*`, `API-*` file each produces.
4. Drafted answers for items 5, 7, 9, 12, 13, 14, 15, 17, 19, 22.
Then stop and ask which blockers to fix. Phase 2: minimal fixes in existing style, tests, README/`env.dist`, run lint/type-check/tests and show results; do not deploy or commit; list what to redeploy, re-test, re-capture, and which answers changed.
