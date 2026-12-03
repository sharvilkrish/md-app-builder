You are auditing this Adobe Commerce App Builder app for Adobe Exchange marketplace approval. Work from the actual code in this repo. Do not rely on my previous answers, and do not guess.
 
  ## Rules
  - Every finding must cite file:line. Mark anything you could not verify from code as "UNVERIFIED (needs manual/deploy test)". Never assert it.
  - Do not edit code, commit or deploy in phase 1. Wait for my approval before phase 2.
  - Never write secrets, tokens, org IDs or customer data into any output or evidence file.
  - If my checklist answers (pasted below) contradict the code, say so. The code wins.
 
  ## Phase 1: Audit (read-only)
 
  Inspect: app.config.yaml, ext.config.yaml, all actions.config.yaml, every action in src/**/actions, src/lib, the admin UI (web-src), .gitlab-ci.yml, package.json, env.dist, .gitignore, README, LICENSE, tests.
 
  Check each item and report PASS / FAIL / UNVERIFIED with evidence:
 
  A. Auth and security (highest rejection risk)
  1. List every action with its `require-adobe-auth` and `include-ims-credentials` values. Flag any public action. For each public action, state what it can read or write and whether it is safe: input validation, no secret exposure, 
  server-side verification of identity or customer group.
  2. Flag any action that returns, mints or proxies an IMS token, client secret or technical-account credential to a caller. This is a critical blocker.
  3. Look for secrets in git: `git ls-files` for .env, .aio, creds files. Search the source and git history for hard-coded keys.
  4. Check that logs redact Authorization, tokens and secrets.
  5. Check for plain http:// calls and for stack traces leaking into responses.
  6. Check CORS, rate and size limits and input validation on public actions.
 
  B. Programmatic interactions with Adobe (items 5-6)
  - Build a complete inventory: IMS, Commerce REST endpoints, GraphQL queries, App Builder DB operations, Runtime actions, Admin UI/App Management hooks. Derive it from code, not from my text. Diff it against the list in my pasted answer 
  and report missing or extra entries.
 
  C. Error handling (items 7-9)
  - List every distinct error condition and status code actually handled. Check that failures return structured 4xx/5xx JSON without stack traces, and that downstream Commerce failures are normalized.
 
  D. Expired-token recovery (item 10)
  - Find the code path that recovers from a 401 or expired token (admin UI and any storefront/caller). If recovery only exists in the caller and not in this app, mark FAIL and propose a concrete implementation. "Not applicable" is a 
  likely rejection.
 
  E. Trace logging (item 11)
  - Is there a configurable switch (env var or LOG_LEVEL)? Does it log every outbound Adobe/Commerce request (endpoint, payload, status, response, error) and every action's status and duration, with timestamps and redaction? If not, FAIL.
 
  F. Caching (item 12)
  - List every cache: what is cached, key, TTL, size cap, and whether it is correct for multi-tenant use. Flag obvious uncached hot-path calls (repeat reference-data, rule lookups).
 
  G. Data and tenant separation (items 13-15)
  - Describe where data is stored (DB collections, config) and how it is separated per customer. Check that the claim "each customer has its own workspace/DB" matches how the app is actually distributed and installed.
  - Describe what auth data the app collects and where it persists.
 
  H. Security tooling (item 19)
  - Report what .gitlab-ci.yml runs (SAST, Secret Detection, Dependency Scanning, npm audit, lint, tests). Run `npm audit --omit=dev` and the test suite, and report real results.
 
  I. Documentation and lifecycle (items 20-22)
  - Is there customer-facing documentation for install, setup, use, maintenance and uninstall? Is uninstall handled in code, and what happens to stored data? Is there a CHANGELOG, a version that matches the git branch/tag, and a 
  maintenance plan?
 
  J. Hygiene
  - Untracked log/evidence files that could contain sensitive data, .gitignore gaps, license headers, and the dependency list with known-vulnerable or unused packages.
 
  ## Phase 1 output
  1. A table: checklist item # -> status (READY / NEEDS CODE / NEEDS EVIDENCE / NEEDS DOC) -> one-line reason.
  2. A ranked list of rejection blockers (critical -> minor), each with file:line, why Adobe would reject it, and the smallest fix.
  3. A "manual work for me" list: demo video, screenshots, deploy-time log captures, certificates, hosted docs, Exchange listing URL. For each log capture, give the exact steps and which `Errors-*`, `Token-*`, `TraceLogging-*` or `API-*` 
  file it produces.
  4. Drafted answers for checklist items 5, 7, 9, 12, 13, 14, 15, 17, 19 and 22, written only from verified facts. Mark claims you could not verify.
 
  Then stop and ask me which blockers to fix.
 
  ## Phase 2: Implement (after approval)
  For each approved fix:
  - Make the minimal change, matching existing code style. Add or update unit tests, and update the README and env.dist.
  - Run the linter (biome), type-check and tests, and show the results.
  - Do not deploy or commit. At the end, list what I must redeploy, re-test and re-capture as evidence, and which of my checklist answers changed because of the code changes.
 


