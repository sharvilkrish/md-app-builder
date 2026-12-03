---
name: app-builder-architecture
description: Choose and design an Adobe Commerce App Builder architecture (events, request/response, cron, Admin UI, storefront). Use when planning or reviewing app structure.
---

# App Builder architecture

Pick the architecture profile(s) first, then read only the matching reference file.

| Need | Profile | Reference |
| :-- | :-- | :-- |
| React to Commerce events | Events | `references/events.md` |
| Synchronous API for admin UI / storefront | Request/response | `references/request-response.md` |
| Scheduled or batch work | Cron / workers | `references/cron.md` |
| Merchant-facing UI | Admin UI | `references/admin-ui.md` |

## Rules
- Verify every ACCS API, event and SDK method against the installed packages and Adobe docs before using it; never assume.
- Inspect the existing project (`app.config.yaml`, `ext.config.yaml`, `package.json`, installed `@adobe/*` versions) before proposing changes.
- Shared behaviour (association cache, logging, errors, token handling) comes from the common framework in `templates/app-builder/lib/`, adapted per project, never improvised.
- Every action sets `require-adobe-auth` deliberately; public actions need input validation, size limits and no secret exposure.
- Output a design (actions, triggers, data stores, auth, config placement) and wait for approval before generating code.
