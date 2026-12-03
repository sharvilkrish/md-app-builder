---
name: common-framework
description: Use the shared App Builder framework templates (logging with redaction, error shaping, token refresh, config validation, auth helpers, tracing) when generating or auditing an app.
---

# Common framework

Tested templates live in `${CLAUDE_PLUGIN_ROOT}/templates/app-builder/lib/` (plain JS, ESM, Jest tests in `templates/app-builder/test/`).

| Need | File |
| :-- | :-- |
| Redacting structured logs, trace switch | `logger.js` |
| Outbound + per-action tracing (status, duration) | `trace.js` |
| JSON errors, no stack leakage, Commerce failure normalising | `errors.js` |
| Token reuse and one-shot 401 recovery | `token-refresh.js` |
| Env/config validation (names only in messages) | `config.js` |
| Webhook HMAC (fails closed), origin check, bearer extraction | `auth.js` |
| Association cache repair | `association.js` (see `association-cache-recovery`) |

Rules: adapt after inspecting the target project's Node version, module system (ESM/CJS/TS) and installed `@adobe/*` versions; never copy blindly into an existing app; never let local copies drift — fix upstream here. Do not decode JWTs as verification; rely on `require-adobe-auth`.
