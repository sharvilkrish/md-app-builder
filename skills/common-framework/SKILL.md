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
| Apply merchant settings at runtime (trace switch, log level, allowed origins) | `runtime-settings.js` |
| CORS + allowed storefront origins for public actions | `cors.js` (`withStorefrontCors`) |
| Store scope headers, scoped settings merge | `scope.js` |
| Short TTL memo for public settings reads | `memo.js` |
| Association cache repair | `association.js` (see `association-cache-recovery`) |

Wiring is part of the job: a copied `logger.js`/`trace.js`/`auth.js` that no action imports is a defect. Every action must go through `withActionTrace` + `applyRuntimeSettings`; public actions must use `withStorefrontCors`. The generic settings/CORS/scope/shell rules every app gets are in `references/generic-config-contract.md` (see `app-generation` step 3a).

Rules: adapt after inspecting the target project's Node version, module system (ESM/CJS/TS) and installed `@adobe/*` versions; never copy blindly into an existing app; never let local copies drift — fix upstream here. Do not decode JWTs as verification; rely on `require-adobe-auth`.
