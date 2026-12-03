---
name: commerce-configuration
description: Decide and implement where App Builder app configuration lives (Commerce Admin UI vs App Management Business Configuration) and validate env/config.
---

# Commerce configuration

Ask the user which applies, then follow it:

1. **Commerce Admin UI** — settings edited in Commerce Admin; app reads them via Commerce APIs. Best for settings merchants already expect in Admin.
2. **Business Configuration (App Management)** — fields declared in the app's business configuration, collected at install/association. Read with `@adobe/aio-commerce-lib-config`. Verify the installed version's API first.

Rules:
- Document every environment variable in `env.dist` (no real values); validate at startup with the framework `config.js` (`validateConfig`).
- Secrets never in Git, `web-src` or logs. Use `.env` (ignored) / Runtime inputs.
- Trace logging switch: configurable (env `LOG_LEVEL` and/or a business-config toggle).
- Never silently change org/project/workspace association.
See `references/placement.md` for the decision checklist.
