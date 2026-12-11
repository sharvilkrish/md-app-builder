---
name: app-generation
description: Generate application code, tests, env.dist, docs and CI for an approved App Builder design from the starter kit plus common framework. Used by md-app-builder.
disable-model-invocation: true
---

# App generation

Precondition: the user approved a design (architecture profile, config placement), the target directory was verified safe, and the starter kit was cleaned up (`scripts/project-discovery/cleanup-starter-kit.js --check` printed `CLEAN`; see `md-app-builder` step 6). Never reintroduce the starter's name, ERP sample events/webhook or sample actions.

1. Inspect the cloned starter kit (module system, Node version, existing lib/, tests, lint).
2. Copy/adapt only the framework pieces needed from `${CLAUDE_PLUGIN_ROOT}/templates/app-builder/lib/` (see `common-framework`), converting to the project's module style. Include `association.js` + refresh action + install step whenever the app resolves a Commerce instance.
3. Respect the chosen config placement: when configuration lives in the app's own Admin UI, do NOT add `businessConfig` to `app.commerce.config.ts` and do NOT register `commerce/configuration/1`; store settings in the app database and edit them in the app's Admin UI Configuration tab. Generate actions per the chosen profile; set `require-adobe-auth` deliberately for each; CORS only through `cors.js` (never a hardcoded `*` on a public action); JSON errors via `errors.js`.
3a. **Generic configuration (mandatory, both placements).** Read `common-framework/references/generic-config-contract.md` and implement all of it; it is what the reference apps share, so every app gets it regardless of domain:
   - Settings `logLevel`, `traceLogging` and (for apps with public actions) `allowedOrigins`, editable where the user chose (Admin UI Configuration tab, saved with `validateOperationalSettings`, ACL-protected; or Business Configuration schema with the same names), plus env fallbacks `LOG_LEVEL`, `TRACE_LOGGING`, `STOREFRONT_ORIGINS`, `TENANT_ID` in `env.dist` (`templates/app-builder/ext.env.dist.snippet`).
   - Wiring in every action: `loadRuntimeSettings` + `withActionTrace`; outbound calls through `tracedFetch`; public actions wrapped in `withStorefrontCors` with `web-custom-options: true` (admin actions use `adminCorsHeaders`); store scope via `resolveStoreScope` where content/settings vary per store.
   - App shell: `setup-database` and `refresh-association-cache` install steps, `installation.messages`, `aclProtected` menu, `sandboxPermissions` when exporting.
   Never generate the fields without the wiring or the wiring without the fields. Settings must not be needed to start (env fallback, trace off, empty origins = browsers refused). Document every setting in the README config table.
4. Port the framework tests that apply to the copied lib files. Do not write additional test suites unless the user asks.
5. Write `env.dist` (names, no values), README (setup, config, operation, troubleshooting, uninstall), CHANGELOG, and CI from `${CLAUDE_PLUGIN_ROOT}/templates/ci/`.
6. Re-run `cleanup-starter-kit.js --check --config-placement <choice>`; it must print `CLEAN` (and regenerate with `npx aio-commerce-lib-app generate all` first if `app.commerce.config.ts` changed).
7. Do not deploy, commit or provision. Validation is `npm test` only, once at the end, via `${CLAUDE_PLUGIN_ROOT}/scripts/validation/run-tests.sh <project>` (compact output; re-run only failing files); QA, API, VAPT, audit and scans are opt-in (user must ask). Report what was generated and what actually ran.
