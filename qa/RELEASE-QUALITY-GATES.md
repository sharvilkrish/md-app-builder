# Release quality gates
- [ ] Lint, type-check, unit/integration tests pass (executed, results attached)
- [ ] `npm audit --omit=dev` reviewed; Semgrep, Trivy/OSV, Gitleaks clean or findings accepted
- [ ] Association-cache fix present (if app resolves a Commerce instance)
- [ ] Trace logging switch works; logs redacted
- [ ] Error responses structured, no stack traces; 401 recovery verified
- [ ] Docs, CHANGELOG, version updated
- [ ] Exchange checklist items verified or marked NEEDS EVIDENCE
Anything not executed is NOT RUN, never PASS.
