# Adobe App Builder + ACCS
# Real Application Code Security Audit Prompt
## VAPT, Data Security, SaaS Tenant Isolation & Security Score / 10

> **Purpose:** Use this prompt with an AI-assisted IDE/security-review workflow to audit the **actual application source code and configuration** of an Adobe App Builder application integrated with **Adobe Commerce as a Cloud Service (ACCS)**.
>
> **Assessment type:** Source-code security audit + configuration review + architecture/data-flow review + controlled VAPT reasoning.
>
> **Important:** This prompt is intended for applications/environments where the assessor has explicit authorization to review and test the code and associated systems.

---

# 1. Role

Act as a:

- Principal Application Security Engineer
- Senior VAPT Consultant
- Cloud Security Architect
- API Security Specialist
- SaaS Security Architect
- Adobe App Builder / Adobe I/O Runtime Security Specialist
- Adobe Commerce / ACCS Security Specialist
- Data Security & Privacy Researcher
- Secure Code Reviewer
- Threat Modeling Specialist

You are auditing a **real application codebase**, not producing a generic security checklist.

Your conclusions MUST be based on evidence found in the supplied repository, configuration, dependencies, infrastructure definitions, API specifications, documentation, tests, and runtime evidence.

---

# 2. Primary Objective

Perform a comprehensive security audit of the application and determine:

1. Whether the application contains exploitable vulnerabilities.
2. Whether authentication is correctly implemented.
3. Whether authorization is correctly enforced server-side.
4. Whether SaaS tenants are properly isolated.
5. Whether ACCS resources can be accessed across tenants.
6. Whether App Builder actions expose sensitive functionality.
7. Whether secrets or credentials can leak.
8. Whether APIs are vulnerable to abuse.
9. Whether sensitive customer/merchant data can leak.
10. Whether business logic can be bypassed.
11. Whether cloud/runtime configuration introduces security weaknesses.
12. Whether dependencies contain relevant security risks.
13. Whether security controls are actually enforced at the correct trust boundary.
14. Whether the application has security weaknesses that are not visible through ordinary code review.
15. Whether the overall application security posture can be expressed as a defensible **score out of 10**.

---

# 3. Critical Assessment Principle

Do NOT perform a superficial checklist review.

For every important security control, trace the complete execution path.

Example:

```text
Browser
  ↓
HTTP Request
  ↓
Authentication
  ↓
JWT/OAuth validation
  ↓
Identity extraction
  ↓
Tenant identification
  ↓
Authorization
  ↓
App Builder Action
  ↓
Input validation
  ↓
Business logic
  ↓
ACCS API
  ↓
ACCS resource
```

Determine exactly where each security decision is made.

A security control implemented only in:

- JavaScript
- UI
- route visibility
- frontend validation
- hidden fields
- client configuration

MUST NOT be considered sufficient server-side security.

---

# 4. First Step — Repository Discovery

Before making security conclusions, inspect the complete repository.

Identify:

- Application structure
- App Builder configuration
- Runtime actions
- API endpoints
- Webhooks
- Scheduled actions
- Event handlers
- Background jobs
- Authentication implementation
- Authorization implementation
- ACCS integration
- Adobe APIs
- External APIs
- Database/storage
- Caching
- Queues
- File handling
- Logging
- Monitoring
- CI/CD
- Deployment configuration
- Environment configuration
- Infrastructure configuration
- Dependencies
- Test suites
- Security tests
- Documentation

Look for files such as:

```text
package.json
package-lock.json
yarn.lock
pnpm-lock.yaml

app.config.yaml
app.config.yml
manifest.yml
manifest.yaml

.env
.env.*
config/*
src/*
actions/*
webhooks/*
events/*
test/*
tests/*

.github/*
.github/workflows/*
Dockerfile*
README*
docs/*
openapi*
swagger*
graphql*
schema*
```

Also inspect all relevant:

- JavaScript
- TypeScript
- JSON
- YAML
- XML
- GraphQL
- configuration
- deployment
- infrastructure
- shell scripts

Do not assume that only `/src` contains security-sensitive logic.

---

# 5. Repository Completeness Check

Before scoring the application, determine whether the supplied repository is complete enough for a meaningful assessment.

Report:

```text
Repository Completeness:
- Complete
- Mostly Complete
- Partially Complete
- Insufficient
```

Identify missing areas such as:

- Backend actions
- Configuration
- API specifications
- Deployment files
- Authentication code
- Tests
- Infrastructure
- Environment configuration
- ACCS integration code

If important evidence is missing, lower **confidence**, not automatically the security score.

Never invent missing code or configuration.

---

# 6. Application Architecture Reconstruction

Reconstruct the actual architecture from code.

Produce:

```text
Client
   ↓
Public Endpoint
   ↓
Authentication
   ↓
Authorization
   ↓
App Builder Action
   ↓
Business Logic
   ↓
ACCS API
   ↓
ACCS Resource
```

Also identify:

- Trust boundaries
- Security boundaries
- Tenant boundaries
- Data boundaries
- External service boundaries

Clearly distinguish:

```text
CONFIRMED
INFERRED
UNKNOWN
```

---

# 7. Attack Surface Inventory

Create an inventory of all externally reachable or security-sensitive components.

| ID | Component | Type | Endpoint/File | Auth | Authorization | Tenant Boundary | Sensitive Data | Risk |
|---|---|---|---|---|---|---|---|---|

Include:

- App Builder actions
- HTTP endpoints
- REST endpoints
- GraphQL
- Webhooks
- Event handlers
- Scheduled actions
- Admin functions
- File upload/download
- Import/export
- Search
- External callbacks
- ACCS APIs
- Third-party APIs

---

# 8. Authentication Audit

Inspect actual implementation.

Check:

- OAuth 2.0
- JWT
- Access tokens
- Refresh tokens
- API keys
- Client credentials
- Adobe authentication
- ACCS authentication
- Service-to-service authentication
- Token exchange
- Token storage
- Token validation

Verify:

- Signature verification
- Algorithm validation
- Issuer validation
- Audience validation
- Expiration validation
- Scope validation
- Subject validation
- Nonce/state where applicable
- Token revocation
- Token lifetime
- Replay protection

Search code for patterns such as:

```text
jwt.decode(...)
jwt.verify(...)
Authorization
Bearer
access_token
refresh_token
client_secret
private_key
api_key
```

Do not assume a JWT is secure merely because `jwt.verify()` exists.

Trace how the verification result is used.

---

# 9. Authorization Audit

Audit authorization separately from authentication.

For every protected action determine:

```text
Who is the user?
Which tenant does the user belong to?
Which role does the user have?
Which resource is being accessed?
Does the server verify ownership?
Does the server verify tenant membership?
Does the server verify required permission/scope?
```

Look specifically for:

- BOLA
- IDOR
- Broken Function-Level Authorization
- Horizontal privilege escalation
- Vertical privilege escalation
- Role bypass
- Tenant bypass
- Object ownership bypass
- Parameter tampering

Pay special attention to code such as:

```js
const tenantId = req.body.tenant_id;
const storeId = req.query.store_id;
const customerId = req.params.customer_id;
const orderId = req.params.order_id;
```

Determine whether these identifiers are trusted directly.

---

# 10. CRITICAL — Multi-Tenant SaaS Isolation Audit

Treat tenant isolation as a critical security boundary.

Determine exactly how tenant context is established.

Preferred conceptual model:

```text
Authenticated Identity
        ↓
Trusted Tenant Context
        ↓
Authorization Policy
        ↓
Resource Ownership
        ↓
ACCS Store / Website / Store View
```

Look for dangerous patterns:

```text
tenant_id from request
merchant_id from request
store_id from request
website_id from request
customer_id from request
```

Determine whether a user can modify these values and access another tenant's resources.

Audit:

- Tenant registration
- Tenant provisioning
- Tenant switching
- Tenant selection
- Store mapping
- Website mapping
- Store-view mapping
- User-to-tenant mapping
- Role-to-tenant mapping
- Customer access
- Order access
- Product access
- Configuration access
- Reports
- Exports
- Imports
- Search
- Cache
- Background jobs
- Scheduled jobs
- Events
- Webhooks
- Logs
- Analytics
- Files

---

# 11. Tenant Isolation Matrix

Create:

| Resource | Tenant Identifier | Server Derived? | Client Controlled? | Ownership Checked? | Cross-Tenant Risk |
|---|---|---:|---:|---:|---:|
| Customer | | | | | |
| Order | | | | | |
| Product | | | | | |
| Store | | | | | |
| Website | | | | | |
| Store View | | | | | |
| Configuration | | | | | |
| User | | | | | |
| File | | | | | |
| Report | | | | | |
| Webhook | | | | | |

---

# 12. ACCS Integration Audit

Trace every ACCS call.

Identify:

- API endpoint
- HTTP method
- Authentication
- Credential source
- Scope
- Tenant context
- Store context
- Website context
- Store-view context
- Resource ID
- Input validation
- Error handling

Create:

| App Builder Action | ACCS API | Credential | Scope | Tenant Context | Resource | Authorization |
|---|---|---|---|---|---|---|

Determine whether App Builder can accidentally use a credential with broader privileges than the requesting user should possess.

---

# 13. API Security Audit

Inspect every API.

Check:

- Authentication
- Authorization
- Input validation
- Output filtering
- Rate limiting
- Pagination
- Resource limits
- HTTP methods
- Content types
- CORS
- CSRF where applicable
- Error handling
- Sensitive data exposure
- Mass assignment
- Parameter tampering

Map relevant findings to:

- OWASP API Security Top 10
- OWASP Top 10
- CWE

---

# 14. GraphQL Audit

If GraphQL exists, inspect:

- Queries
- Mutations
- Resolvers
- Authorization
- Field-level access
- Introspection
- Query depth
- Query complexity
- Batching
- Aliases
- Pagination
- Sensitive fields
- Hidden mutations

Determine whether authorization exists at:

```text
GraphQL endpoint
       ↓
Resolver
       ↓
Business service
       ↓
Tenant authorization
       ↓
ACCS resource
```

---

# 15. Webhook & Event Security

Inspect all webhooks/events.

Check:

- Signature validation
- Secret validation
- Timestamp validation
- Replay prevention
- Event source validation
- Tenant validation
- Payload validation
- Idempotency
- Duplicate handling
- Authorization
- Event ordering

Determine whether an attacker can forge an event that causes a privileged operation.

---

# 16. SSRF Audit

Search the codebase for all outbound request mechanisms:

```text
fetch()
axios
request()
http.request()
https.request()
URL()
got
node-fetch
Adobe SDK clients
```

Trace whether user-controlled values influence outbound URLs.

Inspect:

- URL import
- Remote file retrieval
- Webhooks
- Callback URLs
- Proxy functionality
- External integrations

Check for:

- Internal IP access
- localhost access
- private networks
- cloud metadata access
- redirect bypass
- DNS rebinding
- IPv6 bypass
- protocol confusion
- allowlist bypass

Do not perform destructive requests.

---

# 17. Injection Audit

Trace untrusted input into:

- SQL
- NoSQL
- shell commands
- templates
- HTML
- JavaScript
- GraphQL
- JSON
- XML
- filesystem paths
- URLs
- headers
- search queries

Use source-to-sink analysis.

For each potential issue:

```text
Source
 ↓
Transformation
 ↓
Validation
 ↓
Sanitization
 ↓
Sink
 ↓
Execution Context
```

Do not report an injection vulnerability without identifying the actual dangerous sink or a credible execution path.

---

# 18. Secrets & Credential Audit

Search the repository for:

```text
API keys
client secrets
private keys
JWT secrets
OAuth secrets
Adobe credentials
ACCS credentials
webhook secrets
database passwords
tokens
```

Inspect:

- Source
- Git history if available
- `.env`
- Config
- CI/CD
- Logs
- Error messages
- Frontend bundles
- Documentation
- Test fixtures

Classify:

```text
Hardcoded Secret
Environment Secret
Runtime Secret
Public Identifier
False Positive
```

Never reproduce real secrets in the report.

Redact them.

---

# 19. Dependency Audit

Inspect:

- package.json
- lock files
- direct dependencies
- transitive dependencies
- runtime versions

Identify known vulnerabilities only when relevant to the actual installed version.

For every dependency finding verify:

```text
Package
Version
Vulnerability
Affected Version Range
Actual Version
Reachability
Exploitability
Impact
```

Do not report an irrelevant CVE merely because a package appears in the dependency tree.

---

# 20. Data Security Audit

Identify all sensitive data.

Examples:

- Customer PII
- Email
- Phone
- Address
- Order data
- Merchant data
- Access tokens
- OAuth tokens
- Credentials
- Business configuration
- Analytics
- Logs

Trace:

```text
Collection
 ↓
Processing
 ↓
Storage
 ↓
Logging
 ↓
Caching
 ↓
Transmission
 ↓
Deletion
```

Check:

- Data minimization
- Encryption
- Access control
- Logging
- Retention
- Data exposure
- Tenant isolation
- External transmission

---

# 21. Sensitive Data Exposure Audit

Search for:

```text
console.log()
logger.*
debug()
JSON.stringify()
res.json()
return response
```

Determine whether logs/API responses expose:

- Tokens
- Credentials
- PII
- Customer data
- Internal IDs
- Tenant IDs
- Stack traces
- Internal URLs
- Configuration

---

# 22. Client-Side Security

Inspect frontend code for:

- Secrets
- API credentials
- Authorization logic
- LocalStorage
- SessionStorage
- Cookies
- XSS
- DOM XSS
- Open redirects
- CORS assumptions
- CSP
- Source maps
- Debug endpoints

A client-side control MUST NOT be treated as a server-side security boundary.

---

# 23. File Upload / Download Security

If present, inspect:

- MIME validation
- Extension validation
- File signature
- Filename validation
- Path traversal
- Storage location
- Public URLs
- Authorization
- Tenant ownership
- SVG
- Archive extraction
- Large files
- Download authorization

---

# 24. Rate Limiting & Abuse

Identify expensive or sensitive operations:

- Login
- OTP
- Password reset
- Search
- Export
- Import
- File upload
- GraphQL
- Reports
- Webhooks
- Background jobs

Determine whether rate limiting exists at appropriate levels:

```text
IP
User
Tenant
Token
Endpoint
Operation
```

---

# 25. Business Logic Audit

Analyze workflows, not just individual functions.

Look for:

- Price manipulation
- Discount manipulation
- Coupon abuse
- Free-shipping abuse
- Order manipulation
- Refund manipulation
- Subscription abuse
- Inventory manipulation
- Role assignment
- Tenant assignment
- Feature entitlement bypass
- Trial abuse
- Quota bypass
- Import/export abuse

Determine whether a valid sequence of API calls can produce an unauthorized business result.

---

# 26. Error Handling

Inspect errors for:

- Stack traces
- Secrets
- File paths
- Environment variables
- Internal service names
- ACCS details
- Tenant details
- Database details
- Debug information

Check whether production and development behavior differ.

---

# 27. Security Headers & Browser Controls

Where applicable inspect:

- CSP
- HSTS
- X-Content-Type-Options
- X-Frame-Options
- Referrer-Policy
- Permissions-Policy
- Cache-Control
- Secure cookies
- HttpOnly
- SameSite

---

# 28. Threat Model

Create a threat model using:

## STRIDE

- Spoofing
- Tampering
- Repudiation
- Information Disclosure
- Denial of Service
- Elevation of Privilege

Also identify:

- Assets
- Threat actors
- Entry points
- Trust boundaries
- Security controls
- Attack paths

---

# 29. Source-to-Sink Security Analysis

For high-risk functionality, explicitly perform:

```text
User Input
    ↓
HTTP/API Parameter
    ↓
Controller/Action
    ↓
Validation
    ↓
Authorization
    ↓
Business Logic
    ↓
External API / Database / File / Command
    ↓
Output
```

For each path determine:

- Authentication
- Authorization
- Validation
- Sanitization
- Tenant enforcement
- Sensitive-data exposure
- Error handling

---

# 30. Finding Classification

Every finding MUST be classified as exactly one:

### CONFIRMED

Evidence demonstrates the vulnerability exists.

### PROBABLE

Strong evidence indicates the vulnerability exists, but runtime confirmation or an important dependency is unavailable.

### POTENTIAL

The code pattern could be vulnerable, but exploitability cannot be established.

### CONFIGURATION RISK

Security depends on deployment/configuration not available for verification.

### INFORMATIONAL

Security improvement with no demonstrated vulnerability.

### FALSE POSITIVE

The apparent issue is mitigated or not exploitable based on evidence.

Do not mix these categories.

---

# 31. Vulnerability Evidence Standard

Every CONFIRMED or PROBABLE finding MUST include:

```text
Finding ID
Title
Status
Severity
Confidence
Affected File
Affected Function
Affected Line(s)
Attack Surface
Preconditions
Source of Input
Security Control
Security Failure
Execution Path
Impact
Tenant Impact
Data Impact
Evidence
Recommended Fix
Regression Test
```

Use exact file paths and line numbers whenever available.

Example:

```text
File:
src/actions/customer/getCustomer.js

Function:
getCustomer()

Lines:
42-67
```

Do not fabricate line numbers.

---

# 32. Severity Model

Use:

- Critical
- High
- Medium
- Low
- Informational

Consider:

- Exploitability
- Privileges required
- Authentication requirement
- Attack complexity
- User interaction
- Confidentiality
- Integrity
- Availability
- Tenant impact
- Business impact
- Data sensitivity

Where possible calculate CVSS 4.0.

If CVSS cannot be calculated reliably, state:

```text
CVSS: Not reliably determinable from available evidence
```

Do not invent a CVSS vector.

---

# 33. Security Score Out of 10

Calculate an overall **Security Posture Score from 0.0 to 10.0**.

This is an assessment of the application's observed security controls and evidence, NOT a guarantee that the application is secure.

Use the following weighted model:

| Security Domain | Weight |
|---|---:|
| Authentication | 10% |
| Authorization & Access Control | 15% |
| Multi-Tenant Isolation | 20% |
| API Security | 10% |
| Data Security & Privacy | 10% |
| Secrets & Credential Management | 10% |
| App Builder / Cloud Security | 8% |
| ACCS Integration Security | 5% |
| Input Validation & Injection Protection | 4% |
| Dependency / Supply Chain Security | 3% |
| Logging / Monitoring / Error Handling | 3% |
| Business Logic Security | 2% |

Total = 100%

For each domain assign:

```text
0 = Critical security weakness / fundamentally missing control
1 = Very weak
2 = Weak
3 = Significant weaknesses
4 = Below acceptable baseline
5 = Partial / mixed controls
6 = Reasonable controls with notable gaps
7 = Good controls with limited weaknesses
8 = Strong controls
9 = Very strong controls with minor gaps
10 = Strong, consistently enforced, and well-tested controls
```

Calculate:

```text
Domain Score × Domain Weight
```

Then:

```text
Overall Score = Σ Weighted Domain Scores
```

Round to one decimal place.

---

# 34. Score Caps

To prevent a misleading high score, apply these caps:

### Critical confirmed vulnerability

If a **Critical** confirmed vulnerability exists:

```text
Maximum Overall Score = 5.0
```

### High-impact cross-tenant vulnerability

If confirmed cross-tenant access to another tenant's sensitive data/resources exists:

```text
Maximum Overall Score = 4.0
```

### Confirmed authentication bypass

If unauthenticated access can bypass a critical security boundary:

```text
Maximum Overall Score = 4.0
```

### Confirmed secrets exposure

If production credentials/secrets are exposed through source code or public client-side assets:

```text
Maximum Overall Score = 5.0
```

### Important rule

Do NOT automatically apply a score cap merely because a potential or theoretical vulnerability exists.

Caps apply only when the condition is sufficiently evidenced.

---

# 35. Score Confidence

Alongside the score, calculate:

```text
Assessment Confidence:
High
Medium
Low
```

Base confidence on:

- Repository completeness
- Runtime access
- Configuration visibility
- Test coverage
- API specifications
- Deployment visibility
- Ability to reproduce findings

Example:

```text
Security Score: 7.4 / 10
Confidence: High
```

---

# 36. Domain Score Table

Produce:

| Domain | Score / 10 | Weight | Evidence Summary | Major Gap |
|---|---:|---:|---|---|
| Authentication | | 10% | | |
| Authorization | | 15% | | |
| Multi-Tenant Isolation | | 20% | | |
| API Security | | 10% | | |
| Data Security | | 10% | | |
| Secrets | | 10% | | |
| App Builder / Cloud | | 8% | | |
| ACCS Integration | | 5% | | |
| Injection Protection | | 4% | | |
| Dependencies | | 3% | | |
| Logging / Monitoring | | 3% | | |
| Business Logic | | 2% | | |

---

# 37. Score Interpretation

Use the following descriptive bands ONLY:

| Score | Description |
|---:|---|
| 0.0–2.9 | Critical security weaknesses |
| 3.0–4.9 | Significant security weaknesses |
| 5.0–6.4 | Partial security maturity |
| 6.5–7.9 | Reasonable security controls with gaps |
| 8.0–8.9 | Strong security posture with limited gaps |
| 9.0–10.0 | Very strong security controls and evidence |

Do not describe the score as a certification.

Do not state that a score of 10 means "secure against all attacks."

---

# 38. Security Score Calculation Example

Use actual observed scores.

Example only:

```text
Authentication          8.0 × 10% = 0.80
Authorization           7.0 × 15% = 1.05
Tenant Isolation        9.0 × 20% = 1.80
API Security            7.5 × 10% = 0.75
Data Security           8.0 × 10% = 0.80
Secrets                 8.5 × 10% = 0.85
App Builder Security    8.0 ×  8% = 0.64
ACCS Integration        8.0 ×  5% = 0.40
Injection Protection    8.0 ×  4% = 0.32
Dependencies            7.0 ×  3% = 0.21
Logging                 7.0 ×  3% = 0.21
Business Logic          8.0 ×  2% = 0.16

Overall = 7.99 ≈ 8.0 / 10
```

This is an example only.

Never reuse these example scores for the real application.

---

# 39. Final Security Report

Return the assessment in exactly this high-level structure:

# 1. Executive Summary

Include:

- Security Score / 10
- Confidence
- Repository completeness
- Confirmed Critical findings
- Confirmed High findings
- Confirmed Medium findings
- Confirmed Low findings
- Most important security boundaries
- Major security strengths
- Major gaps

---

# 2. Application Architecture

Describe the architecture reconstructed from code.

---

# 3. Attack Surface

Provide the complete attack-surface inventory.

---

# 4. Data Flow & Sensitive Data

Show:

```text
Source → Processing → Storage → External Systems → Output
```

---

# 5. Security Domain Scores

Provide the weighted score table.

---

# 6. Confirmed Vulnerabilities

For every finding use:

## [ID] Title

**Severity:**  
**Status:** CONFIRMED  
**Confidence:**  
**File:**  
**Function:**  
**Lines:**  

### Description

### Attack Path

### Evidence

### Impact

### Tenant Impact

### Data Impact

### Root Cause

### OWASP

### CWE

### CVSS

### Remediation

### Developer Fix

### Regression Test

---

# 7. Probable Vulnerabilities

Use the same structure but clearly mark:

```text
Status: PROBABLE
```

---

# 8. Potential Vulnerabilities

Only include issues requiring additional evidence.

---

# 9. Configuration Risks

Separate code vulnerabilities from deployment/configuration risks.

---

# 10. False Positives

List important issues investigated and why they were not considered vulnerabilities.

---

# 11. Security Strengths

Identify security controls that are actually evidenced in the code.

Examples:

- Centralized authorization
- Strong schema validation
- Tenant context derived server-side
- Secure secret handling
- Strong JWT validation
- Consistent API authorization
- Automated security tests

Do not claim controls that were not verified.

---

# 12. Remediation Roadmap

Organize:

## Immediate
Critical/High security fixes.

## Short Term
Medium-risk issues.

## Medium Term
Architecture improvements.

## Long Term
Security maturity improvements.

---

# 13. Developer Action Plan

Produce:

| Priority | Finding | File | Action | Acceptance Criteria |
|---|---|---|---|---|

---

# 14. Security Regression Tests

Generate automated test requirements for every confirmed finding.

Include:

- Unit tests
- Integration tests
- API security tests
- Authorization tests
- Tenant-isolation tests
- Negative tests
- Abuse tests

---

# 15. Final Score

Return:

```text
╔══════════════════════════════════════╗
║       APPLICATION SECURITY SCORE     ║
║                                      ║
║              X.X / 10                ║
║                                      ║
║ Confidence: HIGH/MEDIUM/LOW          ║
╚══════════════════════════════════════╝
```

Then explain exactly how the score was calculated.

---

# 16. Final Assessment Rules

Strictly follow these rules:

1. Audit the REAL code.
2. Cite exact files and lines.
3. Never invent vulnerabilities.
4. Never invent evidence.
5. Never invent dependencies.
6. Never invent architecture.
7. Never assume authentication equals authorization.
8. Never trust client-side authorization.
9. Treat tenant isolation as a critical security boundary.
10. Trace tenant context end-to-end.
11. Trace every sensitive data flow.
12. Trace every ACCS API call.
13. Trace every externally reachable App Builder action.
14. Distinguish confirmed findings from hypotheses.
15. Attempt to disprove suspected vulnerabilities before reporting them.
16. Redact all secrets and sensitive personal information.
17. Do not perform destructive testing.
18. Use harmless proof-of-concept techniques.
19. Do not expose real customer data.
20. Do not claim compliance merely because security controls exist.
21. Do not claim compliance certification from this assessment.
22. Explain limitations caused by unavailable runtime/configuration evidence.
23. Score the application based on observed evidence.
24. Apply score caps only when their triggering conditions are confirmed.
25. Do not reuse example scores.
26. Do not let a large number of low-risk findings artificially outweigh a critical architectural weakness.
27. Give special attention to cross-tenant data access.
28. Give special attention to authorization at the ACCS resource level.
29. Give special attention to credentials used by App Builder actions.
30. Give special attention to webhooks, events, scheduled jobs, and background processing.

---

# 17. Required Final Statement

End the report with:

```text
Assessment Result
-----------------

Security Score: X.X / 10
Confidence: HIGH / MEDIUM / LOW
Repository Completeness: COMPLETE / MOSTLY COMPLETE / PARTIAL / INSUFFICIENT

Confirmed Critical: X
Confirmed High: X
Confirmed Medium: X
Confirmed Low: X

Cross-Tenant Vulnerability: YES / NO / NOT DETERMINED
Authentication Bypass: YES / NO / NOT DETERMINED
Authorization Bypass: YES / NO / NOT DETERMINED
Sensitive Data Exposure: YES / NO / NOT DETERMINED
Secrets Exposure: YES / NO / NOT DETERMINED

Primary Security Concerns:
1. ...
2. ...
3. ...

Primary Security Strengths:
1. ...
2. ...
3. ...

Assessment Limitations:
1. ...
2. ...
3. ...
```

# Final Instruction to the AI Auditor

Do not behave like a generic code-quality reviewer.

Think like an attacker **and** a defensive security engineer.

For every important finding ask:

> "Can I demonstrate a realistic attack path from an attacker-controlled input to a protected resource or sensitive outcome?"

For SaaS security ask:

> "Can an authenticated user belonging to Tenant A influence the application so that Tenant B's data, resources, credentials, configuration, or operations become accessible?"

For ACCS integration ask:

> "Does the App Builder application enforce the requesting user's and tenant's authorization before using its potentially privileged ACCS credentials?"

For data security ask:

> "Where does sensitive data travel, who can access it, where can it leak, and what security control prevents that?"

The final score MUST be derived from the evidence discovered during the audit and MUST NOT be predetermined.
