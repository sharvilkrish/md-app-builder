# Generic configuration contract
Derived from what the reference apps (smart-promotions, exit-intent-popup) have in common. Anything here is **generic**: every generated app gets it, whatever its business domain. Domain-specific settings are added on top.

## 1. Operational settings (one settings document per tenant, edited in the app's Admin UI Configuration tab)
| Setting | Type | Rule |
| :-- | :-- | :-- |
| `logLevel` | `error\|warn\|info\|debug` | Admin value wins over env `LOG_LEVEL`; applies within seconds, no redeploy. |
| `traceLogging` | boolean | Admin switch, or env `TRACE_LOGGING=on\|true\|1` (the only way to trace calls made before settings can be read: IMS token, DB connect, role check). Logs every outbound call (target, method, URL, status, duration; request/response redacted + truncated) and each action's status + duration. Off by default. |
| `allowedOrigins` | `string[]` (max 20) | Exact `https` origins. No `*`, paths, or wildcards (strict on save, ignored on read). Effective list = env `STOREFRONT_ORIGINS` ∪ Admin list. Only for apps with public (`require-adobe-auth: false`) actions. |
Code: `lib/runtime-settings.js` (`validateOperationalSettings` on save, `loadRuntimeSettings`/`applyRuntimeSettings` per action). Business-Configuration placement uses the same names in `businessConfig.schema`.

## 2. Logging
Structured JSON, ISO timestamp, redaction of authorization/token/secret/password/api key/cookie/signature (+ domain PII such as emails, coupon codes), strings truncated, depth bounded. One summary line per action (status, durationMs). Wrap every action with `withActionTrace`; outbound calls with `tracedFetch`.

## 3. CORS and origins (public actions)
`withStorefrontCors` (`lib/cors.js`) + `web-custom-options: true` on the action. Reflect `Access-Control-Allow-Origin` only for an allowed origin, `Vary: Origin`, answer the OPTIONS preflight (204). Fail closed: no list at all refuses requests that carry `Origin`; no `Origin` (server-to-server / API Mesh) passes. A failed settings read keeps the env origins. Admin actions (bearer token) use `adminCorsHeaders()` (`*`). Never hardcode `*` on a public action. Document in the README when an API Mesh handles CORS instead (then leave `STOREFRONT_ORIGINS` empty).

## 4. Store scopes
Headers `x-store-website`, `x-store-code`, `x-store-view` (fallback params `websiteCode|storeCode|storeViewCode`), shape `^[a-z0-9_-]{1,64}$` (`lib/scope.js`). Scope is a **selector**, never an identity: rate limits key on tenant + resource + hashed client IP. Scoped settings are sparse overrides, resolved default < website < store view (`mergeScopedSettings`). Responses that depend on scope send `Vary: Origin, x-store-website, x-store-code, x-store-view` (`SCOPE_VARY`). Tenant = deployed IMS org id (admin actions: caller org must equal it, else 401/403) or `TENANT_ID`.

## 5. Settings storage and reads
One document per tenant (scoped docs for website/view). Reads tolerant (invalid stored values fall back to defaults), saves strict (400). Public actions read through `memo` (≈5 s). Saving requires the Admin ACL resource (`aclProtected: true` menu + server-side role check).

## 6. App shell every app declares
- `installation.customInstallationSteps`: `setup-database` (indexes; remove data on uninstall) and `refresh-association-cache`; `installation.messages.postInstallation` tells the admin where to add origins and publish the first item.
- `adminUi.menu`: `aclProtected: true`, `sandboxPermissions: ["allow-downloads"]` when the page exports CSV/JSON.
- `include-ims-credentials: true` for DB/Commerce calls (no IMS vars in `env.dist`); `final: true` on public actions.

## 7. env.dist (names only)
`LOG_LEVEL`, `TRACE_LOGGING`, `STOREFRONT_ORIGINS`, `TENANT_ID`, `DB_REGION` (see `templates/app-builder/ext.env.dist.snippet`). Every variable documented; never commit values.
