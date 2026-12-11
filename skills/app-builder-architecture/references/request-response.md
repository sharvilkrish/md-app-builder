# Request/response profile
- Web actions (`web: yes`) with `require-adobe-auth: true` for admin callers; public storefront actions need explicit justification.
- Public storefront actions handle CORS themselves with `web-custom-options: true` and `withStorefrontCors` (`cors.js`): reflect only allowed origins (env `STOREFRONT_ORIGINS` ∪ Admin `allowedOrigins`), `Vary: Origin`, preflight 204, 403 for a disallowed browser origin. Never `*` on a public action. Admin actions answer `*` (bearer auth). Store scope comes from `x-store-website|code|view` headers (`scope.js`). See `common-framework/references/generic-config-contract.md`.
- Structured JSON errors with correct status codes; no stack traces; 500s carry only a reference id (framework `errors.js`).
- Validate input and cap body size. Never return or proxy IMS tokens, client secrets or technical-account credentials.
- Callers recover from 401/expired tokens by refreshing and retrying once (framework `token-refresh.js`).
