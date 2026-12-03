---
name: md-app-builder
description: Create, audit or extend an Adobe Commerce App Builder app, or review its architecture, security or Exchange readiness. Run explicitly.
disable-model-invocation: true
---

# md-app-builder

Start by asking which intent applies (use AskUserQuestion):
1. Create a new application → **New application**
2. Audit an existing application → **Existing application**
3. Add a feature to an existing application → **Existing application** steps 1–5, then implement only the approved feature
4. Review architecture, security or Marketplace readiness → invoke `commerce-review`, `marketplace-readiness` or `app-builder-architecture`

Safety rules in `docs/ARCHITECTURE.md` always apply. Evidence over assumption: never claim something exists without verifying.

## New application
1. Ask: new directory or existing one?
2. Ask for project name and path.
3. Run `${CLAUDE_PLUGIN_ROOT}/scripts/project-discovery/check-dir.sh <path>`. `NONEMPTY` → report contents and get explicit confirmation before anything else; never delete or overwrite.
4. Clone the official Adobe Commerce Integration Starter Kit. Confirm the repository URL with the user (do not guess it) and clone into the verified directory.
5. Inspect the starter kit and its dependencies **before** changing anything.
6. Ask architecture: Commerce events, request/response, cron/scheduled, Admin UI, storefront integration, or a combination (see `app-builder-architecture`).
7. Ask where configuration lives: Commerce Admin UI, or Business Configuration in App Management (see `commerce-configuration`).
8. Present the design and wait for approval, then generate using the `app-generation` skill and the common framework (`common-framework`).
9. Generate tests, `env.dist`, docs and CI config (`templates/ci/`).
10. Run validation (install, lint, tests, `npm audit --omit=dev`) and report real results; mark anything not run as NOT RUN.

## Existing application
1. Run `${CLAUDE_PLUGIN_ROOT}/scripts/project-discovery/discover.sh <project>`; read the real config.
2. Identify architecture and existing patterns.
3. Compare against the common framework (`references/framework-gap-checklist.md`).
4. Identify missing/outdated components.
5. Produce a file-by-file improvement plan with `file:line` evidence; UNVERIFIED where it cannot be checked from code.
6. **Stop.** No refactor, commit or deploy without approval. Fix only what is approved; make no unrelated changes.
