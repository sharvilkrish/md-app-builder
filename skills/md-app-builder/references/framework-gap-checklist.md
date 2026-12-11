# Framework gap checklist (existing app audit)
For each item report PASS / FAIL / NOT APPLICABLE / UNVERIFIED with file:line.
- Association cache: `ensureFreshAssociation` before instance resolution; hourly `refresh-association-cache`; install/uninstall step; tests.
- Logging: redaction of Authorization/tokens/secrets; `LOG_LEVEL`; trace switch; per-action status+duration.
- Logging wiring: framework logger/trace are actually imported by every action (grep `withActionTrace`, `tracedFetch`); raw `AioLogger` with only `LOG_LEVEL` = FAIL.
- Generic settings: `logLevel`, `traceLogging` and, for public actions, `allowedOrigins` exist in the chosen config placement, are validated on save (`validateOperationalSettings`), ACL-protected, and read at runtime (`loadRuntimeSettings`); env fallbacks `LOG_LEVEL`, `TRACE_LOGGING`, `STOREFRONT_ORIGINS` documented in `env.dist`.
- Origins/CORS: every `require-adobe-auth: false` action is wrapped in `withStorefrontCors` (or equivalent) with `web-custom-options: true`; ACAO reflected only for allowed origins, `Vary: Origin`, no hardcoded `*`, fails closed without a list. "CORS left to the gateway" with no in-code check = FAIL unless an API Mesh is documented.
- Store scope: scope headers validated for shape, treated as selector not identity (rate limits not keyed on it), `Vary` includes scope headers.
- App shell: `setup-database` + `refresh-association-cache` install steps, `aclProtected` menu, `installation.messages`.
- Errors: structured JSON, no stack traces, Commerce failures normalised.
- Token handling: cached, refreshed before expiry, 401 recovery in the app (not only in callers); no token returned to callers.
- Config: `env.dist` documents every variable; startup validation; no secrets in Git.
- Auth: `require-adobe-auth`/`include-ims-credentials` deliberate per action; webhook signature fails closed; no hardcoded `*` CORS on public actions.
- CI: SAST, secret detection, dependency scan, tests (`templates/ci/`).
- Docs: install, setup, use, maintenance, uninstall; CHANGELOG.
