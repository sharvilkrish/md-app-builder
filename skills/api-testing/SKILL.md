---
name: api-testing
description: Build API inventory, contract, functional, authorization and security-matrix tests for App Builder actions and Commerce integrations.
disable-model-invocation: true
---

# API testing

**Opt-in only.** Run this only when the user's prompt explicitly asks for it. Never as a default step of generation, audit or review; the default check is `npm test`.

Read only playbook §7 (lines 475–604), never the whole file. Run tests via `${CLAUDE_PLUGIN_ROOT}/scripts/validation/run-with-allure.sh` (compact output; generates and opens the Allure report). Follow playbook §7 (`${CLAUDE_PLUGIN_ROOT}/skills/qa-automation/references/playbook.md`): inventory and contract (§7.1), functional (§7.2), authorization (§7.3), security matrix (§7.4), contract/property testing (§7.5).

- Derive the API inventory from code (`ext.config.yaml`, action sources), not from docs.
- Lint OpenAPI with Spectral once a contract exists.
- Test negative cases: missing/expired token, wrong tenant, oversize body, bad types, replayed webhook.
- Record results with the five statuses; attach evidence (redacted request/response). Never include tokens or customer data.
- Run only against environments you are authorised to test; never production.
