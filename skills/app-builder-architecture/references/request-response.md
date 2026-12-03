# Request/response profile
- Web actions (`web: yes`) with `require-adobe-auth: true` for admin callers; public storefront actions need explicit justification.
- Do not set `Access-Control-*` headers in actions: Runtime adds them and duplicates break browsers. Enforce allowed origins in code (403) instead.
- Structured JSON errors with correct status codes; no stack traces; 500s carry only a reference id (framework `errors.js`).
- Validate input and cap body size. Never return or proxy IMS tokens, client secrets or technical-account credentials.
- Callers recover from 401/expired tokens by refreshing and retrying once (framework `token-refresh.js`).
