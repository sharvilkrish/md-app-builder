# Framework gap checklist (existing app audit)
For each item report PASS / FAIL / NOT APPLICABLE / UNVERIFIED with file:line.
- Association cache: `ensureFreshAssociation` before instance resolution; hourly `refresh-association-cache`; install/uninstall step; tests.
- Logging: redaction of Authorization/tokens/secrets; `LOG_LEVEL`; trace switch; per-action status+duration.
- Errors: structured JSON, no stack traces, Commerce failures normalised.
- Token handling: cached, refreshed before expiry, 401 recovery in the app (not only in callers); no token returned to callers.
- Config: `env.dist` documents every variable; startup validation; no secrets in Git.
- Auth: `require-adobe-auth`/`include-ims-credentials` deliberate per action; webhook signature fails closed; no Access-Control headers set in actions.
- CI: SAST, secret detection, dependency scan, tests (`templates/ci/`).
- Docs: install, setup, use, maintenance, uninstall; CHANGELOG.
