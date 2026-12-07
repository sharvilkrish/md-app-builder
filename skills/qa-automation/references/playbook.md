> **Note (md-app-builder):** This playbook was written for the "Smart Back-in-Stock Notifications" app. Retained in full as the source of QA/API/VAPT requirements; adapt app-specific sections (journeys, events, email) to the target app. Never report a test as PASS unless it ran.

---
date: 2026-12-03
status: Engineering baseline --- validate against target ACCS tenant
title: Smart Back-in-Stock Notifications --- QA, Automation, API
  Security & VAPT Playbook
version: 1.0
---

# Smart Back-in-Stock Notifications

## QA, Automation, API Testing, Security & VAPT Playbook

**Platform:** Adobe Commerce as a Cloud Service (ACCS) + Adobe App
Builder\
**Purpose:** A practical engineering specification and Claude Code
execution guide for end-to-end QA, API testing, dashboard validation,
security testing and controlled VAPT.

> **Non-negotiable rule:** Never report a test as passed unless it
> actually ran and its assertions passed. Use `PASS`, `FAIL`, `BLOCKED`,
> `NOT RUN` and `NOT APPLICABLE`. Mocks do not count as proof of ACCS
> integration.

# 1. Mission and quality objectives

Validate the complete journey:

1.  Shopper subscribes to an unavailable product or exact purchasable
    variant.
2.  Subscription is stored against the correct Commerce instance,
    website and store view.
3.  A supported ACCS event or reconciliation process detects a possible
    inventory change.
4.  Application verifies authoritative salability/availability using
    supported ACCS functionality.
5.  Correct subscriptions are selected according to SKU, store context,
    customer preference and status.
6.  Immediate or scheduled notification jobs are created idempotently.
7.  A sandbox email provider accepts the message and returns delivery
    events where supported.
8.  Notification history and analytics are updated accurately.
9.  Admin dashboard metrics reconcile with source records.
10. Authorization, tenant isolation, privacy, resilience and abuse
    protections hold under negative tests.

Test layers required:

-   Unit/component and service tests.
-   Persistence and integration tests.
-   API functional, contract and authorization tests.
-   ACCS integration tests against an authorized non-production tenant.
-   Playwright browser E2E tests.
-   Event, scheduler and email workflow tests.
-   Dashboard data correctness and visual/accessibility tests.
-   SAST, SCA, secret, configuration and DAST scans.
-   Controlled manual VAPT.
-   Load, stress, spike, soak and recovery tests.
-   Deployment smoke tests.

## 1.1 Release blockers

Do not declare production readiness with:

-   Unresolved Critical or High security findings.
-   Any confirmed cross-tenant data access.
-   Authentication or authorization bypass.
-   Duplicate-notification defects that can spam customers.
-   Notification for a product/variant not salable in the relevant
    context.
-   Unsubscribe that fails to prevent future messages.
-   Materially incorrect dashboard KPIs.
-   Failed critical end-to-end workflows.
-   Critical ACCS integrations validated only with mocks.
-   Credentials, tokens or sensitive customer data exposed in source,
    logs or reports.

Medium/Low findings need an owner, remediation date and documented risk
acceptance.

# 2. Recommended QA toolchain

Use a TypeScript-first stack where it fits the existing repository.

  -----------------------------------------------------------------------
  Area                    Recommended tool        Purpose
  ----------------------- ----------------------- -----------------------
  Browser E2E             Playwright Test         Admin, storefront,
                                                  browser flows, traces
                                                  and screenshots

  API automation          Playwright              API tests using shared
                          `APIRequestContext`     TypeScript fixtures and
                                                  reporting

  Unit/integration        Vitest                  Business rules,
                                                  scheduling,
                                                  repositories and
                                                  services

  Test reporting          Allure Report +         Suites, steps,
                          `allure-playwright`     severity, attachments
                                                  and history

  API contract            OpenAPI +               Lint and validate
                          Spectral/Redocly        application-owned API
                                                  contracts

  Property-based API      Schemathesis, if a      Schema-driven
  tests                   reliable OpenAPI        negative/fuzz testing
                          contract exists         in controlled
                                                  environments

  DAST                    OWASP ZAP Automation    Passive baseline and
                          Framework               approved staging scans

  Manual security         Burp Suite (features    Manual auth,
                          depend on edition)      authorization and
                                                  workflow assessment

  SAST                    Semgrep                 Source-code security
                                                  analysis

  Dependency/SBOM         Trivy + OSV-Scanner or  Vulnerability and
                          npm audit               dependency inventory

  Secret scan             Gitleaks + Trivy        Committed secrets and
                                                  accidental credential
                                                  exposure

  Performance             Grafana k6              API load, stress,
                                                  spike, soak and
                                                  thresholds

  Accessibility           axe-core with           Dashboard and
                          Playwright              storefront
                                                  accessibility

  CI                      Existing supported CI   Repeatable gates and
                          pipeline                report artifacts
  -----------------------------------------------------------------------

### 2.1 Reporting recommendation

Use **Allure as the primary QA report**. Optionally use **Grafana** for
longer-term operational and performance trends from k6 and application
telemetry. Grafana is not a replacement for test case reporting.

Tool selection rules:

-   Inspect existing tools before adding alternatives.
-   Pin versions and commit lockfiles.
-   Keep QA/security tooling out of production dependencies.
-   Use maintained official packages and trusted container images.
-   Verify current tool compatibility before installation.
-   Respect actual App Builder Runtime action, scheduler, concurrency
    and payload limits.

# 3. Claude Code repository discovery rules

Before changing files, Claude Code must:

1.  Inspect repository structure, package manifests/lockfiles, App
    Builder configuration, extension configuration, Runtime actions,
    event registrations, web assets, data model, CI and existing tests.
2.  Identify current Commerce workspace/extension points. Do not alter
    Adobe project/workspace associations.
3.  Discover actual application API routes and schemas from source.
    Never invent endpoints.
4.  Identify data entities, indexes, lifecycle states, tenant scoping
    and retention logic.
5.  Identify actual ACCS APIs, GraphQL operations, events and
    authentication mechanisms used.
6.  Document required test environment variables by name, but never
    print secret values.
7.  Identify current test tools and CI conventions.
8.  Build a requirement-to-code-to-test traceability matrix.
9.  Identify observability and testability gaps.
10. Produce a proposed test architecture and phased file plan before
    broad refactoring.

**Never assume PaaS-only Magento endpoints, events, SDK methods, storage
APIs or quotas exist in ACCS.** Verify against current Adobe
documentation and the target tenant. If unverified, mark
`BLOCKED — requires tenant/API confirmation`.

Do not run destructive scans against production or shared environments.
Do not commit secrets, real customer data, IMS tokens or email
credentials. Do not suppress failing tests to create a green pipeline.

# 4. Suggested QA structure

Adapt to existing project conventions; do not force duplicate structure.

``` text
tests/
  unit/{subscription,inventory,scheduling,notifications,analytics}/
  integration/{persistence,commerce,events,email,scheduler}/
  api/{functional,contract,authorization,negative}/
  e2e/{storefront,admin,dashboard,workflows}/
  security/{auth,tenant-isolation,abuse,regression}/
  performance/k6/
  fixtures/
  factories/
  helpers/
  data/
docs/
  QA-STRATEGY.md
  TEST-DATA.md
  API-TEST-PLAN.md
  SECURITY-TEST-PLAN.md
  VAPT-RISK-REGISTER.md
  RELEASE-QUALITY-GATES.md
playwright.config.ts
allure-results/
allure-report/
security-reports/
performance-reports/
```

Generated reports must be excluded from Git unless explicitly sanitized
and approved. Restrict artifact access and retention because
screenshots/traces may contain PII or tokens.

# 5. End-to-end business workflow tests

## 5.1 Subscription journey

  -----------------------------------------------------------------------
  ID                      Scenario                Expected result
  ----------------------- ----------------------- -----------------------
  E2E-001                 Guest subscribes to     Subscription persisted
                          unavailable simple      
                          product                 

  E2E-002                 Registered customer     Correct customer
                          subscribes              context associated

  E2E-003                 Invalid email submitted Validation error; no
                                                  record

  E2E-004                 Duplicate subscription  Defined
                                                  idempotent/conflict
                                                  behaviour; no duplicate
                                                  active record

  E2E-005                 Same email subscribes   Two distinct
                          to two SKUs             subscriptions

  E2E-006                 Configurable child SKU  Exact child SKU
                          selected                recorded

  E2E-007                 Shopper changes variant Only newly selected
                                                  variant is subscribed

  E2E-008                 Product already salable Documented policy
                                                  applied; no misleading
                                                  waiting subscription

  E2E-009                 Customer cancels        Ineligible for future
                                                  notifications

  E2E-010                 Unsubscribe link used   Safe idempotent result;
                          twice                   no reactivation

  E2E-011                 Customer changes        Preference and next due
                          frequency               time recalculated

  E2E-012                 Guest and customer      Behaviour follows
                          share email             documented
                                                  identity/uniqueness
                                                  policy
  -----------------------------------------------------------------------

## 5.2 Inventory and event processing

  -----------------------------------------------------------------------
  ID                      Scenario                Expected result
  ----------------------- ----------------------- -----------------------
  INV-001                 Supported inventory     Authenticated and
                          event received          accepted

  INV-002                 Duplicate event         Idempotently processed

  INV-003                 Delayed event           Current authoritative
                                                  salability checked
                                                  before send

  INV-004                 Replayed event          No duplicate
                                                  notification

  INV-005                 Unknown SKU             Safely
                                                  ignored/quarantined and
                                                  logged

  INV-006                 Quantity rises but      No notification
                          remains unsalable       

  INV-007                 Product becomes salable Eligible subscriptions
                                                  queued

  INV-008                 Product disabled        No notification

  INV-009                 Product unavailable on  No notification for
                          subscribed website      that context

  INV-010                 One configurable child  Only matching child
                          becomes salable         subscribers qualify

  INV-011                 Backorders enabled      Approved salability
                                                  definition applied

  INV-012                 Transient handler       Retry/reconciliation
                          failure                 recovers without
                                                  duplicate send

  INV-013                 Malformed/forged event  Rejected; no state
                                                  mutation
  -----------------------------------------------------------------------

Required evidence: sanitized event payload, correlation ID,
authoritative Commerce availability response, selected subscription IDs,
queue record, notification record and dashboard impact.

## 5.3 Scheduling and digest

Use an injectable clock for deterministic unit tests. Do not wait real
days/weeks in CI.

  -----------------------------------------------------------------------
  ID                      Scenario                Expected result
  ----------------------- ----------------------- -----------------------
  SCH-001                 Immediate               Job queued immediately

  SCH-002                 Hourly                  Included in next hourly
                                                  window

  SCH-003                 Daily                   One daily digest per
                                                  subscriber/window

  SCH-004                 Weekly                  Configured weekday and
                                                  local time

  SCH-005                 Monthly day 1--28       Configured day

  SCH-006                 Monthly day 31          Explicit last-day
                                                  policy

  SCH-007                 Different timezones     Correct local delivery
                                                  time

  SCH-008                 DST spring-forward      No invalid/duplicate
                                                  local delivery

  SCH-009                 DST fall-back           No duplicate digest for
                                                  same window

  SCH-010                 Preference changed      Cutoff policy applied
                          before dispatch         

  SCH-011                 Cancelled before        Excluded
                          dispatch                

  SCH-012                 Product unsalable       Final availability
                          before dispatch         recheck prevents stale
                                                  email

  SCH-013                 Multiple products       One digest with correct
                          become available        items

  SCH-014                 Concurrent scheduler    Only one logical send
                          workers                 

  SCH-015                 Scheduler misses run    Reconciliation handles
                                                  overdue work
  -----------------------------------------------------------------------

## 5.4 Email workflow

-   Correct recipient, sender, subject, locale and store branding.
-   Correct product name, SKU, image and URL.
-   Dynamic values are HTML-escaped.
-   Malicious template content cannot execute script in email or Admin
    preview.
-   Unsubscribe token is unique, unguessable, scoped and
    expiry-controlled.
-   Digest never exposes other recipients.
-   Large digests are bounded and rendered safely.
-   Provider timeout cannot create duplicate sends.
-   Provider acceptance and delivery webhook are distinct states.
-   Invalid provider webhook signature is rejected.
-   Duplicate provider webhook is idempotent.
-   Bounce/complaint suppression is applied if provider supports it.
-   Retries are bounded and use backoff.
-   Logs do not expose credentials or unnecessary PII.

Use a provider sandbox/test inbox. Never send bulk tests to real
customers.

# 6. Admin dashboard QA

Every KPI must have a written formula, source entity, time boundary,
timezone and scope.

  --------------------------------------------------------------------------------
  ID                      Metric / behaviour        Validation
  ----------------------- ------------------------- ------------------------------
  DASH-001                Total subscriptions       Matches count under documented
                                                    rules

  DASH-002                Active subscriptions      Excludes
                                                    cancelled/expired/ineligible

  DASH-003                Notified subscriptions    Uses defined lifecycle state

  DASH-004                Pending notifications     Reconciles with eligible
                                                    queued jobs

  DASH-005                Failed notifications      Separates terminal failures
                                                    from retries

  DASH-006                Email                     Distinguishes provider
                          sent/accepted/delivered   acceptance from confirmed
                                                    delivery

  DASH-007                Top products              Ranking matches filtered
                                                    source dataset

  DASH-008                Demand by SKU             Does not merge unrelated
                                                    variants

  DASH-009                Time-series trends        Correct timezone and bucket
                                                    boundaries

  DASH-010                Store/website filters     No cross-scope leakage

  DASH-011                Date filters              Correct inclusive/exclusive
                                                    boundaries

  DASH-012                Export                    Rows and totals match filtered
                                                    grid

  DASH-013                Empty state               No fake demo metrics

  DASH-014                Large dataset             Pagination/sorting/filtering
                                                    remain correct

  DASH-015                Concurrent updates        Consistent within documented
                                                    freshness window
  --------------------------------------------------------------------------------

### Dashboard UX, accessibility and visual QA

Validate:

-   Clear KPI hierarchy, concise labels and metric definitions/tooltips.
-   Date-range and website/store filters apply consistently.
-   KPI cards show value and comparison period only when valid
    comparison data exists.
-   Trend charts have readable axes, date labels, legends and empty
    states.
-   Product demand distinguishes parent product and child SKU.
-   Notification health shows queued, retrying, failed and
    accepted/delivered states.
-   Failure details are actionable but do not expose secrets.
-   Loading, empty, partial failure and retry states are designed.
-   Responsive Admin layouts work at supported viewports.
-   Keyboard navigation, focus, labels, contrast and screen-reader
    semantics.
-   No fabricated conversion, recovered revenue or delivery percentages.
-   Dashboard queries are paginated/aggregated; never load all
    subscriptions into the browser.

# 7. API testing strategy

## 7.1 API inventory and contract

Discover actual routes, methods, schemas, auth and permissions from
implementation. Document:

-   Route/method and purpose.
-   Request/response schema.
-   Authentication and required role.
-   Tenant/instance scope.
-   Rate limit.
-   Idempotency behaviour.
-   Status codes and error envelope.
-   PII classification.
-   Audit/logging expectations.

Maintain OpenAPI for application-owned APIs and lint it in CI. Do not
claim ACCS APIs are covered unless their actual published contracts are
included.

## 7.2 Functional API tests

For every endpoint test:

-   Valid request.
-   Missing/null/empty/wrong-type/boundary values.
-   Invalid enums.
-   Unknown resource IDs.
-   Malformed JSON and unsupported content type.
-   Oversized payload.
-   Invalid path/query parameters.
-   Pagination, sorting and filters.
-   Duplicate/idempotent request.
-   Concurrent requests.
-   Correct success/error status and response schema.
-   No stack traces or internal implementation details.

## 7.3 Authorization tests

Run every relevant endpoint as:

-   No token.
-   Invalid token.
-   Expired token.
-   Wrong audience/issuer where applicable.
-   Valid identity without required role.
-   Admin without required resource scope.
-   Instance A identity attempting to access instance B.
-   Customer A attempting to read/update Customer B subscription.
-   Guest attempting customer-only action.
-   Read-only administrator attempting write.
-   Revoked/disabled association where applicable.

Expected: deny by default, no data leakage and no side effects.

## 7.4 API security matrix

  --------------------------------------------------------------------------
  Risk                                Test
  ----------------------------------- --------------------------------------
  BOLA / IDOR                         Change
                                      subscription/customer/product/tenant
                                      identifiers and attempt unauthorized
                                      read/write

  Broken function-level authorization Call Admin actions as guest/storefront
                                      identity

  Property-level authorization        Attempt to set tenant ID, status,
                                      customer ID, provider state or
                                      protected fields

  Authentication weaknesses           Missing/expired/forged tokens, wrong
                                      audience, unsafe token handling

  Mass assignment                     Submit unexpected protected fields

  Injection                           Safe SQL/NoSQL/command/template
                                      injection probes in test data

  XSS                                 Stored/reflected HTML/script probes in
                                      product/customer/template fields and
                                      Admin views

  SSRF                                User-controlled URLs in previews,
                                      webhooks or remote assets; validate
                                      allowlists/redirects

  CORS                                Untrusted origins, wildcard
                                      credentials, methods and headers

  Rate limiting                       Subscription spam, email trigger
                                      abuse, report query abuse

  Replay                              Re-submit events, webhooks,
                                      unsubscribe and idempotency requests

  Information disclosure              Stack traces, secrets, tokens, PII and
                                      tenant metadata

  Resource exhaustion                 Large bodies, huge pages/digests,
                                      expensive filters

  Business logic                      Salable/disabled product, cancelled
                                      subscriber, repeated restock cycle

  Webhook security                    Invalid signature, stale timestamp,
                                      replay, wrong tenant, oversized
                                      payload

  Cache isolation                     Cache key leakage across tenant/store
                                      contexts
  --------------------------------------------------------------------------

Use harmless test payloads and synthetic data. Do not run destructive
payloads against production.

## 7.5 Contract/property testing

-   Compare actual response with OpenAPI schema.
-   Reject unexpected sensitive properties.
-   Verify stable error envelope and content type.
-   Test pagination invariants and maximum page size.
-   Verify cache headers for private/customer data.
-   Fuzz boundary values in non-production.
-   Use Schemathesis only after accurate OpenAPI exists and only against
    controlled targets.
-   Treat schema drift as a review-required CI failure.

# 8. Security and VAPT plan

## 8.1 Rules of engagement

Active security testing is restricted to:

-   Project-owned local/staging deployments.
-   Explicitly authorized ACCS non-production tenant.
-   Synthetic records and test accounts.
-   Email provider sandbox.
-   Approved rate, duration and test window.

**Never run active scans, fuzzing, brute force, denial-of-service,
destructive payloads or exploit attempts against Adobe-managed shared
infrastructure, production Commerce tenants or third-party systems
without explicit written authorization and an approved scope.**

For Adobe-managed endpoints, test the application-controlled integration
boundary. Report suspected Adobe platform vulnerabilities through
Adobe's published security process. Do not attempt to exploit Adobe
infrastructure.

## 8.2 Standards baseline

-   OWASP ASVS 5.0.0 --- application security verification.
-   OWASP API Security Top 10 --- API risk categories.
-   OWASP Web Security Testing Guide --- web testing methodology.
-   OWASP Cheat Sheet Series --- secure implementation guidance.
-   OWASP ZAP Automation Framework --- repeatable DAST.
-   CWE Top 25 --- common dangerous weaknesses.
-   NIST SSDF --- secure development lifecycle.

Use a risk-based ASVS Level 2-aligned baseline for this
Admin/customer-data application, with the security owner confirming
final control selection.

## 8.3 Required security domains

### Identity, authentication and session

-   Authentication on all protected Admin APIs.
-   Validate token signature, issuer, audience, expiry and intended use
    using the correct trusted mechanism.
-   No access/refresh tokens in URLs, analytics, browser storage where
    avoidable, logs or reports.
-   Logout/revocation behaviour.
-   No privilege escalation through frontend state.
-   CSRF protection for cookie-authenticated state-changing operations.
-   Secure cookie flags where cookies are used.
-   Sensitive operations require appropriate authorization.
-   No default credentials/test accounts in production.

### Authorization and tenant isolation

-   Server-side ACL on every Admin action.
-   Deny-by-default.
-   Object ownership and instance scope checked on every read/write.
-   Tenant ID cannot be overridden by untrusted request payload.
-   Background jobs carry trusted instance context.
-   Queue records cannot be replayed under another tenant.
-   Cache keys include tenant and store context.
-   Analytics, exports and logs are scoped.
-   Cross-tenant negative tests for every resource family.

### Input validation and injection

-   SQL/NoSQL injection probes in search, filters and identifiers.
-   Command injection probes wherever process execution exists.
-   HTML/script injection in templates, labels and customer data.
-   Template expression injection and unsafe dynamic evaluation.
-   Path traversal in file/template handling.
-   Email header injection in subject/sender fields.
-   JSON parser depth/size limits.
-   Unicode normalization and email parsing edge cases.
-   Output encoding in Admin UI and email rendering.

### SSRF and outbound network

-   Allowlist outbound destinations for provider callbacks, URL previews
    and remote assets.
-   Block loopback, link-local, private and metadata destinations where
    user-controlled fetching exists.
-   Validate redirects at every hop.
-   Restrict protocols to required HTTPS.
-   Avoid arbitrary URL fetch functionality.
-   Apply egress controls where supported.
-   Do not probe cloud metadata services or Adobe internal endpoints.

### CORS, browser and transport

-   Explicit allowed origins; no wildcard origin with credentials.
-   Restrict methods and headers.
-   Validate preflight.
-   HTTPS enforced.
-   Appropriate HSTS, CSP, frame-ancestors, nosniff and referrer policy
    where applicable.
-   No clickjacking of Admin views.
-   No mixed content.
-   Validate postMessage origin if iframe messaging is used.

### Webhook and event security

-   Verify signatures through supported mechanisms.
-   Reject unsigned/malformed deliveries where verification is required.
-   Timestamp/replay protection where supported.
-   Idempotent processing.
-   Validate payload schema and size.
-   Bind events to trusted Commerce instance context.
-   Recheck authoritative salability.
-   Event payload cannot override tenant, recipient or provider
    settings.

### Email abuse and privacy

-   Rate-limit public subscriptions and email-triggering workflows.
-   Prevent email bombing and account enumeration.
-   Secure unsubscribe token entropy, expiry, scope and replay.
-   Unsubscribe token grants no broader access.
-   Protect provider credentials.
-   Verify provider webhook signatures.
-   Prevent header injection and unsafe HTML.
-   Prevent recipient leakage in digest emails.
-   Apply consent/suppression rules.
-   Bound customer-configurable schedules.

### Secrets, dependencies and supply chain

-   No secrets in Git, reports, screenshots or artifacts.
-   Scan current source and history where appropriate.
-   Pin dependencies and review lockfile changes.
-   Scan direct and transitive dependencies.
-   Review package provenance and install scripts for new critical
    dependencies.
-   Generate SBOM for release artifacts where practical.
-   Review licenses.
-   Protect CI credentials and restrict workflow permissions.
-   Do not expose production secrets to untrusted PR code.
-   Verify build artifact integrity.

### Privacy and data protection

-   Minimize stored customer data.
-   Mask email addresses in logs and Admin views by role.
-   Test retention and deletion policies.
-   Test customer export/deletion workflows.
-   Audit consent changes where required.
-   Keep PII out of URLs and analytics labels.
-   Restrict backup/export access and retention.

### Business logic and concurrency

-   Repeated inventory event cannot create duplicate sends.
-   Concurrent scheduler workers cannot send same digest twice.
-   Cancellation racing with dispatch follows defined final eligibility
    check.
-   Product becoming unsalable before send is rechecked.
-   Preference changes racing with dispatch follow documented cutoff.
-   Retry cannot create a second successful send.
-   Notification lifecycle transitions are valid and auditable.
-   Restock → sell-out → restock creates distinct availability cycles
    only as defined by business rules.

# 9. Automated security scans

Run scans against repository and controlled staging. Pin versions and
retain machine-readable reports.

``` bash
# Dependency review
npm audit --audit-level=high

# Secret scan
gitleaks detect --source . --redact \
  --report-format json --report-path security-reports/gitleaks.json

# Repository vulnerability/secret/license scan
trivy repo . --format json \
  --output security-reports/trivy-repo.json

# Filesystem scan including misconfiguration where relevant
trivy fs --scanners vuln,misconfig,secret,license . \
  --format json --output security-reports/trivy-fs.json

# SAST
semgrep scan --config auto --json \
  --output security-reports/semgrep.json .

# OpenAPI lint (only after the contract exists)
npx @redocly/cli lint docs/openapi.yaml
```

Verify flags against installed tool versions. `npm audit` is not a
complete supply-chain assessment. Trivy repository and filesystem modes
have different coverage. Do not upload private source or secret-bearing
reports to public services. Review false positives and suppressions with
justification, owner and expiry.

## 9.1 OWASP ZAP

Recommended stages:

1.  Local/staging passive baseline scan for suitable builds.
2.  Authenticated staging scan after safe test-user/context setup.
3.  OpenAPI/GraphQL-aware scan only for application-owned endpoints and
    confirmed scope.
4.  Manual review of findings.
5.  Controlled active scan only in isolated, authorized environment with
    rate limits and test data.

Example passive baseline scan (only after confirming the target is an
application-owned staging system):

``` bash
docker run --rm -t \
  -v "$(pwd)/security-reports:/zap/wrk/:rw" \
  ghcr.io/zaproxy/zaproxy:stable \
  zap-baseline.py \
  -t "$STAGING_BASE_URL" \
  -r zap-baseline.html \
  -J zap-baseline.json
```

A baseline scan is not a full penetration test and cannot prove absence
of vulnerabilities. For authenticated/multi-step scans, use ZAP
Automation Framework configuration. Store credentials in CI secret
storage, never in YAML committed to Git.

## 9.2 Burp manual assessment

Against authorized staging:

-   Map application-owned routes and roles.
-   Inspect authentication/session handling.
-   Test object/function authorization.
-   Test tenant boundaries.
-   Review CORS, CSP and security headers.
-   Test input validation and template rendering.
-   Inspect event/webhook and unsubscribe workflows.
-   Verify sensitive data exposure.
-   Retest confirmed findings after remediation.

Burp scanner features depend on edition/licensing. Do not assume
Community Edition has automated scanner functionality.

# 10. Performance and resilience

## 10.1 Workload profiles

  -----------------------------------------------------------------------
  Test                    Purpose                 Guardrail
  ----------------------- ----------------------- -----------------------
  Baseline                Establish normal        Low traffic
                          latency/throughput      

  Load                    Expected peak traffic   Agreed target

  Stress                  Find breaking point     Isolated staging and
                                                  stop criteria

  Spike                   Sudden                  Controlled and bounded
                          subscription/restock    
                          burst                   

  Soak                    Detect long-term        Staging window
                          degradation             

  Recovery                Backlog drains after    Controlled worker
                          interruption            pause/restart

  Scheduler burst         Many subscribers due    Synthetic subscribers
                          simultaneously          

  Provider throttling     Validate backoff and    Sandbox/mock provider
                          queue stability         
  -----------------------------------------------------------------------

Critical paths: subscription create/cancel, Admin grid, dashboard KPIs,
product demand reports, event handler, queue claim/dispatch, digest
generation, provider integration and reconciliation.

## 10.2 Provisional performance objectives

These are starting targets only. Validate against App Builder/ACCS
limits and agreed SLOs:

-   Application-owned read APIs: p95 under 500 ms at agreed normal load.
-   Application-owned write APIs: p95 under 800 ms.
-   Dashboard initial data response: p95 under 2 seconds for agreed
    dataset/filter.
-   No unbounded query or response.
-   No duplicate notifications during concurrency tests.
-   Queue backlog drains within agreed recovery objective after provider
    recovery.
-   Error rate/latency remain within approved peak-load thresholds.

Do not apply these targets to Adobe-managed APIs or third-party
providers without separate agreement.

## 10.3 k6 skeleton

Create separate scripts for subscription create/cancel, Admin grid,
dashboard KPIs and application-owned event ingestion. Simulate worker
load only through a safe test interface.

``` javascript
import http from 'k6/http';
import { check } from 'k6';

export const options = {
  scenarios: {
    subscription_load: {
      executor: 'ramping-vus',
      startVUs: 1,
      stages: [
        { duration: '1m', target: 5 },
        { duration: '3m', target: 20 },
        { duration: '1m', target: 0 },
      ],
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<800'],
  },
};

export default function () {
  const baseUrl = __ENV.TEST_API_BASE_URL;
  if (!baseUrl) throw new Error('TEST_API_BASE_URL is required');

  // Replace with a verified application-owned endpoint.
  const response = http.get(`${baseUrl}/health`);
  check(response, {
    'health endpoint returns success': (r) => r.status === 200,
  });
}
```

This is a starter only. Replace the sample route with a verified
application-owned route and implement safe cleanup for created test
data. Use k6 thresholds to fail runs; checks alone do not necessarily
fail the whole test run.

# 11. Test data strategy

## 11.1 Synthetic fixtures

Create deterministic factories for:

-   Commerce instances A and B.
-   Website/store view A and B.
-   Guest subscriber and registered customers A/B.
-   Simple product and configurable parent/child SKUs.
-   Out-of-stock, salable, disabled and backorder-enabled products.
-   Multi-stock/source scenarios if supported by tenant.
-   Immediate/hourly/daily/weekly/monthly preferences.
-   Pending, accepted, delivered, bounced and failed notifications.
-   Admin roles with different permissions.

Use reserved example domains such as `example.test` or a
provider-designated test inbox. Never use real customer email addresses.

## 11.2 Isolation and cleanup

-   Each test run receives a unique run ID.
-   Tag created records with test-run correlation ID where schema
    allows.
-   Cleanup deletes only records owned by that test run.
-   Never bulk-delete without a test-run ownership filter.
-   Use isolated test Commerce products/SKUs.
-   Do not mutate shared catalog/inventory fixtures without
    coordination.
-   If ACCS test data cannot safely reset, use unique synthetic records
    and documented retention.
-   Never use production data as fixtures.

## 11.3 Clock control

Implement an injectable clock for application scheduling logic. Unit
tests may freeze/advance it. Integration tests validate actual scheduled
triggers in controlled environments. Never change system time on shared
infrastructure.

# 12. Allure reporting

**Required.** Every QA run must generate and save an Allure report. Use
`scripts/validation/run-with-allure.sh <project>` (plugin root), which runs the
suite with the right adapter, generates `allure-report/`, preserves history,
archives to `allure-archive/<timestamp>/` and opens the browser.

Configure Allure Playwright if compatible with the installed Playwright
version.

Reports should include:

-   Epic/feature/story labels.
-   Test ID and requirement ID.
-   Severity and owner.
-   Environment/build identifier.
-   Test-run correlation ID (no secrets or customer PII).
-   Clear steps and expected/actual result.
-   Screenshot on UI failure.
-   Playwright trace on failure/retry.
-   Sanitized console/network error summaries.
-   Sanitized request/response excerpts for API tests.
-   Links to CI run, commit and issue.
-   Environment metadata.
-   Historical trend and flaky-test tracking.

Suggested hierarchy:

``` text
Epic: Back-in-Stock Application
  Feature: Subscription Management
    Story: Guest subscription
      E2E-001 Guest subscribes to unavailable simple product
  Feature: Inventory Availability
    Story: Salability verification
      INV-007 Product becomes salable
  Feature: Notification Scheduling
    Story: Weekly digest
      SCH-004 Weekly delivery schedule
  Feature: Dashboard
    Story: KPI reconciliation
      DASH-001 Total subscriptions
  Feature: Security
    Story: Tenant isolation
      SEC-TENANT-001 Cross-instance read denied
```

Playwright configuration concept:

``` typescript
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['allure-playwright'],
  ],
  use: {
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
});
```

Verify the adapter's current configuration and add required
metadata/attachments. Example report commands (verify installed Allure
version):

``` bash
npx playwright test
allure generate allure-results --clean -o allure-report
allure open allure-report
```

Archive Allure results/report, traces, security and performance reports
as CI artifacts with restricted access and retention.

# 13. CI/CD quality pipeline

  -----------------------------------------------------------------------
  Stage                   Checks                  Gate
  ----------------------- ----------------------- -----------------------
  1\. Validate            Format, lint, typecheck Must pass

  2\. Unit                Vitest                  Must pass

  3\. Build               App Builder             Must pass
                          build/package           
                          validation              

  4\. SAST                Semgrep                 No unaccepted
                                                  critical/high

  5\. Secrets             Gitleaks + Trivy        No verified exposed
                                                  secrets

  6\. SCA/SBOM            Trivy/OSV/npm audit     No unaccepted
                                                  critical/high

  7\. Contract            OpenAPI lint/schema     Must pass
                          tests                   

  8\. API integration     Application API tests   Must pass

  9\. ACCS integration    Authorized tenant       Critical journeys pass
                          API/event tests         or explicitly blocked

  10\. E2E                Playwright              Critical journeys pass
                          storefront/Admin        

  11\. DAST               ZAP passive baseline    No untriaged
                                                  high-confidence
                                                  critical/high

  12\. Performance        Scheduled k6 profile    Approved thresholds
                                                  pass

  13\. Reporting          Allure + scan artifacts Archived

  14\. Release approval   Risk/evidence review    Explicit approval
  -----------------------------------------------------------------------

Do not run destructive active DAST or stress tests automatically on
every PR.

Suggested scripts (adapt; do not copy blindly):

``` json
{
  "scripts": {
    "test:unit": "vitest run",
    "test:api": "playwright test tests/api",
    "test:e2e": "playwright test tests/e2e",
    "test:report": "allure generate allure-results --clean -o allure-report",
    "test:security:secrets": "gitleaks detect --source . --redact",
    "test:security:deps": "trivy repo .",
    "test:security:sast": "semgrep scan --config auto .",
    "test:performance": "k6 run tests/performance/k6/subscription-create.js"
  }
}
```

# 14. Risk register

  -----------------------------------------------------------------------------
  ID                Risk                  Initial             Mitigation
                                          likelihood/impact   
  ----------------- --------------------- ------------------- -----------------
  R-01              ACCS endpoint/event   High/High           Tenant capability
                    assumed from PaaS                         matrix and real
                    docs                                      integration proof

  R-02              Inventory event       Medium/High         Reconciliation,
                    delayed/missed                            idempotency and
                                                              replay tests

  R-03              Wrong variant         Medium/High         Child-SKU
                    notified                                  fixtures and
                                                              variant E2E

  R-04              Duplicate send under  Medium/High         Atomic job claim,
                    concurrency                               idempotency and
                                                              race tests

  R-05              Cross-instance data   Medium/Critical     Backend tenant
                    leakage                                   scoping and
                                                              adversarial tests

  R-06              Admin authorization   Medium/Critical     ACL matrix and
                    bypass                                    endpoint negative
                                                              tests

  R-07              Provider              High/Medium         Retry/backoff,
                    outage/throttling                         queue monitoring,
                                                              sandbox

  R-08              Timezone/DST error    Medium/Medium       IANA timezone and
                                                              boundary tests

  R-09              Dashboard KPI         Medium/High         Metric
                    inaccurate                                definitions and
                                                              independent
                                                              reconciliation

  R-10              PII leaks into        Medium/High         Redaction tests
                    logs/reports                              and artifact
                                                              access controls

  R-11              Public endpoint       Medium/High         Rate limiting and
                    abused                                    enumeration tests

  R-12              Dependency            Medium/High         Lockfile review,
                    vulnerability                             SCA, SBOM and
                                                              provenance

  R-13              Runtime               Medium/High         Bounded batches
                    timeout/concurrency                       and measured
                    limits                                    action duration

  R-14              Storage/indexing      Medium/High         Load tests and
                    inadequate                                storage decision
                                                              gate

  R-15              Active scan impacts   Low/Critical        Rules of
                    shared Adobe                              engagement and
                    infrastructure                            target allowlist
  -----------------------------------------------------------------------------

These are initial qualitative ratings, not measured probabilities.
Reassess after discovery.

# 15. VAPT severity and finding format

Use CVSS 4.0 as a technical reference, plus business impact,
exploitability, tenant scope and data sensitivity.

  -----------------------------------------------------------------------
  Severity                            Handling
  ----------------------------------- -----------------------------------
  Critical                            Stop release; immediate
                                      containment/remediation

  High                                Stop production release unless
                                      authorized security owner formally
                                      accepts risk

  Medium                              Owner, remediation plan and target
                                      date

  Low                                 Track and remediate based on risk

  Informational                       Document and improve where
                                      worthwhile
  -----------------------------------------------------------------------

Every finding must include:

-   ID/title and affected component/route/version.
-   Environment and authorized scope.
-   Severity and rationale.
-   CWE/OWASP mapping where relevant.
-   Preconditions/required privileges.
-   Sanitized reproduction steps and evidence.
-   Impact/business risk and root cause.
-   Recommended remediation.
-   Regression test ID.
-   Owner, status and retest date.

Scanner alerts must be manually validated. Do not dismiss a finding
solely because a scanner labels it informational.

# 16. Deployment smoke suite

Run this non-destructive suite after each deployment to an authorized
test environment:

1.  Application health endpoint responds.
2.  Admin UI loads for authorized administrator.
3.  Unauthenticated user cannot access protected Admin data.
4.  Guest creates test subscription for controlled out-of-stock SKU.
5.  Duplicate subscription handled correctly.
6.  Subscription appears in Admin grid.
7.  Unauthorized user cannot read it.
8.  Controlled availability transition is processed through supported
    event/reconciliation path.
9.  Immediate notification enters queue exactly once.
10. Email sandbox accepts message.
11. Notification history updates.
12. Dashboard KPI reflects subscription and notification.
13. Unsubscribe prevents future notification.
14. Cross-instance check denies access to another instance's record.
15. Logs/reports contain no secrets or unnecessary PII.

If safe inventory transition is unavailable, mark the step `BLOCKED` and
run it in a dedicated integration environment. Never fake a pass.

# 17. Release-readiness checklist

## Functional

-   [ ] Guest and registered subscription journeys pass.
-   [ ] Variant/child SKU behaviour passes.
-   [ ] ACCS salability verified.
-   [ ] Immediate and scheduled frequencies pass.
-   [ ] Digest grouping and cancellation cutoff pass.
-   [ ] Email templates, sandbox delivery and unsubscribe pass.
-   [ ] Retry/idempotency/race tests pass.
-   [ ] Dashboard KPI reconciliation passes.
-   [ ] Export and filters pass.

## SaaS integration

-   [ ] Required ACCS APIs verified in target tenant.
-   [ ] Required events and payload semantics verified.
-   [ ] IMS authentication and service permissions verified.
-   [ ] Admin UI SDK extension and ACL verified.
-   [ ] Runtime/scheduler limits measured.
-   [ ] Storage and retention approved.
-   [ ] Multi-instance installation/association model verified.

## Security

-   [ ] No unresolved Critical/High findings.
-   [ ] Tenant isolation tests pass.
-   [ ] BOLA/IDOR and function-level authorization pass.
-   [ ] Secret scan clean.
-   [ ] Dependency scan reviewed.
-   [ ] SAST reviewed.
-   [ ] ZAP baseline reviewed.
-   [ ] Manual VAPT completed for approved scope.
-   [ ] PII/log/report redaction verified.
-   [ ] Findings have owners and retest evidence.

## Performance and operations

-   [ ] k6 baseline and agreed load profile pass.
-   [ ] Queue recovery measured.
-   [ ] Provider rate limiting handled.
-   [ ] Monitoring/alerting configured.
-   [ ] Allure report archived.
-   [ ] Deployment smoke suite passes.
-   [ ] Rollback/recovery documented.
-   [ ] Support runbook and known limitations documented.

# 18. Claude Code phased execution plan

## Stage 1 --- Discover and plan (no broad code changes)

-   Inspect repository and test infrastructure.
-   Produce `docs/QA-STRATEGY.md`.
-   Produce `docs/API-TEST-PLAN.md`.
-   Produce `docs/SECURITY-TEST-PLAN.md`.
-   Produce `docs/VAPT-RISK-REGISTER.md`.
-   Produce ACCS API/event capability matrix with evidence.
-   Produce requirement-to-test traceability matrix.
-   Identify instrumentation gaps and blockers.
-   Present architecture and implementation plan for review.

## Stage 2 --- Test foundations

-   Configure Vitest and Playwright if absent.
-   Configure Allure.
-   Add deterministic factories and test-run isolation.
-   Add environment guard that fails safely if a production URL is
    supplied.
-   Add sanitized logging and artifact redaction.
-   Add API helpers and CI scripts.

## Stage 3 --- Critical business tests

Prioritize: 1. Subscription and duplicate protection. 2. Product/variant
association. 3. ACCS salability verification. 4. Event idempotency and
reconciliation. 5. Immediate notification. 6. Daily/weekly/monthly
scheduling and digest. 7. Unsubscribe and cancellation cutoff. 8.
Dashboard KPI reconciliation. 9. Multi-instance isolation.

## Stage 4 --- Security automation

-   Add SAST, secret and dependency scans.
-   Add OpenAPI lint and authorization negative tests.
-   Configure ZAP passive baseline against staging.
-   Add security regression tests.
-   Produce manual VAPT checklist.
-   Do not launch active scans until scope and authorization are
    approved.

## Stage 5 --- Performance and release gates

-   Establish measured baseline.
-   Add k6 smoke and controlled load profiles.
-   Add CI thresholds from measured/approved SLOs.
-   Archive Allure, security and performance reports.
-   Add release readiness summary.

## Stage 6 --- Final audit

Provide: - Implemented test inventory. - Local/CI commands. - Coverage
summary (line/branch/function where meaningful). - E2E pass/fail/blocked
status. - ACCS integration evidence and limitations. - API security
coverage matrix. - SAST/SCA/DAST results. - VAPT findings and
remediation status. - Performance results and thresholds. - Allure
report instructions. - Known gaps and next actions.

Never claim "100% secure", "fully penetration tested" or "all
vulnerabilities covered". Testing reduces risk; it cannot prove absence
of all vulnerabilities.

# 19. Claude Code master prompt

Use after adding this file to the repository, for example as
`docs/QA-AUTOMATION-VAPT-PLAYBOOK.md`:

> Read `docs/QA-AUTOMATION-VAPT-PLAYBOOK.md` completely and treat it as
> the quality engineering baseline.
>
> First inspect the repository, existing implementation, tests, Adobe
> App Builder configuration, ACCS integrations, APIs, events,
> persistence and CI. Do not assume PaaS Magento APIs or undocumented
> Adobe SaaS capabilities.
>
> Do not start by installing tools or rewriting application code. First
> produce a repository assessment, test architecture,
> requirement-to-test traceability matrix, ACCS API/event capability
> matrix, security threat summary and phased implementation plan.
>
> Identify which workflows can be tested locally with mocks, which
> require an authorized ACCS non-production tenant, and which are
> blocked pending Adobe tenant/API confirmation.
>
> Prefer the existing project conventions and a TypeScript-first test
> stack. Use Playwright for browser/API automation, Vitest for unit
> tests, Allure for reporting, ZAP for controlled DAST, Semgrep for
> SAST, Gitleaks/Trivy for secrets/dependency/configuration scanning and
> k6 for performance. Avoid redundant tools and unnecessary production
> dependencies.
>
> Build tests for subscription → inventory availability → notification
> scheduling → email delivery → notification history →
> analytics/dashboard. Cover immediate/hourly/daily/weekly/monthly
> preferences, timezone/DST, digest behaviour, cancellation, retries,
> idempotency, concurrency, child SKUs and multi-instance isolation.
>
> Implement API functional, contract, negative, authorization and OWASP
> API security regression tests, including BOLA/IDOR,
> function-level/property-level authorization, injection, XSS, SSRF
> where applicable, CORS, rate limiting, replay, webhook signature
> validation, information disclosure, mass assignment, resource
> exhaustion and tenant isolation.
>
> Every dashboard KPI must have a documented definition and independent
> reconciliation against source records. Never use fake metrics in
> production.
>
> Keep security testing within local or explicitly authorized staging
> using synthetic data. Start with passive DAST. Do not run destructive
> scans, denial-of-service tests, brute force, exploit attempts or
> active scans against Adobe-managed infrastructure, production tenants
> or third parties. Request explicit approval before active VAPT.
>
> Add deterministic clocks, isolated fixtures, safe test cleanup,
> redacted artifacts, CI gates and useful Allure failure evidence.
>
> Work in small phases. After each phase, run relevant tests, report
> exact commands and actual results, changed files, failures and
> blockers. Do not claim a test passed if it did not run. Do not
> suppress failing tests without documented approval.
>
> Begin with Stage 1 discovery and planning only. Do not modify
> application code until the assessment and proposed plan are presented.

# 20. Official references

Verify current versions and compatibility before implementation.

## Test and reporting

-   Playwright: https://playwright.dev/docs/intro
-   Playwright API testing: https://playwright.dev/docs/api-testing
-   Playwright trace viewer: https://playwright.dev/docs/trace-viewer
-   Allure Playwright: https://allurereport.org/docs/playwright/
-   Vitest: https://vitest.dev/guide/
-   Grafana k6: https://grafana.com/docs/k6/latest/
-   k6 thresholds:
    https://grafana.com/docs/k6/latest/using-k6/thresholds/

## Security

-   OWASP ASVS: https://owasp.org/projects/ASVS
-   OWASP API Security Top 10: https://api-security.owasp.org/
-   OWASP Web Security Testing Guide:
    https://owasp.org/www-project-web-security-testing-guide/
-   OWASP ZAP Automation Framework:
    https://www.zaproxy.org/docs/automate/automation-framework/
-   Semgrep: https://semgrep.dev/docs/
-   Gitleaks: https://github.com/gitleaks/gitleaks
-   Trivy: https://trivy.dev/docs/
-   OSV-Scanner: https://google.github.io/osv-scanner/
-   Burp documentation: https://portswigger.net/burp/documentation

## Adobe

-   Adobe Commerce extensibility:
    https://developer.adobe.com/commerce/extensibility/
-   Adobe App Builder: https://developer.adobe.com/app-builder/
-   Commerce Admin UI SDK:
    https://developer.adobe.com/commerce/extensibility/admin-ui-sdk/
-   Adobe Commerce web APIs:
    https://developer.adobe.com/commerce/webapi/
-   Adobe I/O Events: https://developer.adobe.com/events/

# 21. Final engineering principle

The goal is not to maximize tool count. The goal is trustworthy evidence
that the application behaves correctly, securely and reliably in the
actual ACCS SaaS environment.

Prioritize:

1.  Correct business behaviour.
2.  Correct ACCS SaaS integration.
3.  Tenant isolation and authorization.
4.  Reliable scheduling, idempotency and email delivery.
5.  Accurate dashboard and reporting.
6.  Security testing and remediation.
7.  Performance and operational resilience.
8.  Maintainable automation and useful reports.

A green CI pipeline is meaningful only when tests exercise real risks
and critical integrations are verified against the target environment.
