---
name: association-cache-recovery
description: Diagnose or add the Commerce association cache fix when every Commerce call returns 404 after re-association or tenant move.
---

# Association cache recovery

Symptom: all Commerce REST/GraphQL calls return 404 after unassociate/reinstall/re-associate/tenant or region move; code and config are fine. Root cause and history: `references/stale-association-notes.txt`.

**Quick manual fix (no code):** delete the `system.association` key from Adobe I/O State in each region; it refills from Files.

## Adding the permanent fix (template, not a blind copy)
1. Inspect first: installed `@adobe/aio-commerce-lib-config`, `@adobe/aio-commerce-lib-app`, `@adobe/aio-lib-state`, `@adobe/aio-lib-files` versions; the key `system.association`; Files path `system/system.association.json`; the regions actually supported in this environment (template lists amer, emea, apac, aus — verify).
2. Adapt `templates/app-builder/lib/association.js` (`createAssociationGuard`) into the app's `lib/`, wiring real `getFiles`, `initState`, `getCommerceInstance`.
3. Call `ensureFreshAssociation()` before the app resolves the Commerce instance (30 s trust window; never throws).
4. Add the hourly backstop action from `templates/app-builder/actions/refresh-association-cache.js` (alarm trigger + rule in `ext.config.yaml`).
5. Register the install/uninstall step from `templates/app-builder/scripts/refresh-association-cache.js` in the app's lifecycle config.
6. Port `templates/app-builder/test/association.test.js`.
7. Verify: failed cache writes are handled, refresh stays non-fatal, Files is never written.

Rules: purge only differing State entries; never modify Files; never log full association records or credentials.
