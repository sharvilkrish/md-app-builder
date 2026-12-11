# Changelog

## 1.0.3
- **Generic configuration contract** derived from what smart-promotions and exit-intent-popup have in common (`skills/common-framework/references/generic-config-contract.md`): settings `logLevel`, `traceLogging`, `allowedOrigins` (Admin value wins, env `LOG_LEVEL`/`TRACE_LOGGING`/`STOREFRONT_ORIGINS` as fallback, origins = union), CORS for public actions, store-scope headers, tolerant-read/strict-save settings documents, and the app shell (install steps, ACL menu, messages).
- New framework templates with tests: `runtime-settings.js`, `cors.js` (`withStorefrontCors`, fails closed), `scope.js`, `memo.js`; `ext.env.dist.snippet`, public-action snippet with `web-custom-options`. `isOriginAllowed` no longer treats `*` or an empty list as allow-all.
- `app-generation` step 3a makes all of it mandatory in both config placements, with wiring. Fixed contradictory docs: `request-response.md` and the checklist said "no Access-Control headers in actions", while `commerce-review` and both reference apps require in-action CORS.
- Found while auditing price-alerts: raw `AioLogger`, no trace switch, no origin check, no settings for either.

## 1.0.2
- New application: the starter kit is now cleaned up automatically right after install (`scripts/project-discovery/cleanup-starter-kit.js`, tested). It takes the user's app display name, id and description and replaces the starter's identity (`app.commerce.config.ts`, `package.json`, lockfile root, telemetry name, README), removes the ERP sample events, the Cart Stock Validation webhook, sample actions/tests and Adobe's community files, and detaches the `origin` remote that points at Adobe's repo. Dry run by default; `--apply` backs up everything it changes outside the project; `--check` reports leftovers (including a stale generated manifest) and must print `CLEAN` before an app is reported done.
- `md-app-builder` now asks for the app display name and description up front, regenerates the manifest after cleanup (`npx aio-commerce-lib-app generate all`) and re-checks at the end.
- Configuration placement clarified: choosing the app's own Admin UI never adds `businessConfig` or the `commerce/configuration/1` extension (which creates an unwanted Business Configuration screen in App Management); `--check --config-placement admin-ui` enforces it.

## 1.0.1
- QA/E2E runs now always produce an Allure report: `scripts/validation/run-with-allure.sh` runs Playwright/Vitest/Jest with the Allure adapter, generates `allure-report/`, keeps history for trends, archives each run, and opens it in the browser. `qa/QA-STRATEGY.md` documents what is covered and how.
- `/md-aio-cmd` can switch an app between Console workspaces (e.g. Stage/B2B/Production) via `scripts/aio-cli/switch-workspace.sh`: status/list, dry run, confirmed switch with `.aio`/`.env` backup and verification.

## 1.0.0
- Foundation: manifest, entry skills, alias installer, docs, structure validator.
- Knowledge skills and agents; `commerce-review` copied from the team's personal skill.
- Common framework templates (JS + Jest): association cache recovery, logging/redaction, tracing, errors, token refresh, config, auth.
- `/md-app-builder` workflow and project discovery scripts; `/md-aio-cmd` with code-enforced read-only DB guard and AIO CLI detection/redaction.
- QA, API testing, VAPT and Exchange readiness skills with the source playbooks split into references.
- Narrow hooks (post-edit syntax check, pre-commit secret scan) and GitLab CI template.
- Marketplace template in `dist-marketplace/`.
- Question handling: arguments and cwd auto-detection first, free text asked in plain chat, AskUserQuestion only for real choices.
- New application: starter kit is cloned and installed automatically once the target directory is verified safe.
- QA, API testing, VAPT, Exchange readiness and commerce-review are opt-in (explicit user request only); the default check is `npm test`.
