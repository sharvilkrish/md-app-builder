---
name: commerce-configuration
description: Decide and implement where App Builder app configuration lives (the app's own Admin UI vs App Management Business Configuration) and validate env/config.
---

# Commerce configuration

Ask the user which applies, then follow it:

1. **The app's own Admin UI** — a Configuration tab inside the app's Admin UI page (Admin UI SDK); settings are stored by the app (e.g. one document per tenant in App Builder Database Storage) and validated server-side with an ACL check for saving. Do NOT declare `businessConfig` and do NOT register the `commerce/configuration/1` extension: that creates a "Business Configuration" screen in App Management that the user did not choose.
2. **Business Configuration (App Management)** — fields declared in the app's business configuration, collected at install/association. Read with `@adobe/aio-commerce-lib-config`. Verify the installed version's API first.

Rules:
- Document every environment variable in `env.dist` (no real values); validate at startup with the framework `config.js` (`validateConfig`).
- Secrets never in Git, `web-src` or logs. Use `.env` (ignored) / Runtime inputs.
- Required fields in either placement: `logLevel`, `traceLogging`, and (for apps with public web actions) `allowedOrigins`; env `LOG_LEVEL`/`TRACE_LOGGING`/`STOREFRONT_ORIGINS` are fallbacks (origins are the union). They must be editable where the user chose to configure and read at runtime via `loadRuntimeSettings`. Full contract: `common-framework/references/generic-config-contract.md`.
- Not setting up a source for these is the usual cause of "Configure shows nothing" / settings missing: if the app has none of these fields anywhere, add them.
- Never silently change org/project/workspace association.
See `references/placement.md` for the decision checklist.
