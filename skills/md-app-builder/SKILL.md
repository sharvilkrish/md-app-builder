---
name: md-app-builder
description: Create, audit or extend an Adobe Commerce App Builder app, or review its architecture, security or Exchange readiness. Run explicitly.
disable-model-invocation: true
---

# md-app-builder

## How to ask (applies to every question in this skill)
- **Arguments first:** read `$ARGUMENTS` (e.g. `/path/to/app audit`) and skip any question it already answers.
- **Auto-detect first:** if the current directory contains `app.config.yaml`, propose it ("Found an App Builder app at <path>. Use it?") as a yes/no choice instead of asking for a path.
- **Free text goes in plain chat:** for a path, project name or feature description, write the question as a normal message, then stop and wait for the user's reply. Do NOT use AskUserQuestion for these.
- **AskUserQuestion is for real choices only** (intent, architecture, config placement, confirmations). Never add an "Other" option: the tool already provides a typing box.
- **Never block on "not decided yet":** continue with the steps that don't need the answer and ask again once there is something concrete to react to.

Start by asking which intent applies (AskUserQuestion, four choices):
1. Create a new application → **New application**
2. Audit an existing application → **Existing application**
3. Add a feature to an existing application → **Existing application** steps 1–5 first; then ask (plain chat) what to build, with the findings in view; implement only the approved feature. If the feature is not decided yet, stop after the plan and say so.
4. Review architecture, security or Marketplace readiness → invoke `commerce-review`, `marketplace-readiness` or `app-builder-architecture`

Safety rules in `docs/ARCHITECTURE.md` always apply. Evidence over assumption: never claim something exists without verifying.

## New application
1. Ask (choice): new directory or existing one?
2. Ask in plain chat (one message) for: project path, **app display name** (the name users will see in Commerce Admin / App Management / Exchange), a one-line **description**, and the project name if different. Derive the app id as a slug of the display name (lowercase, dashes; `node ${CLAUDE_PLUGIN_ROOT}/scripts/project-discovery/cleanup-starter-kit.js` validates it) and show it for correction. Skip anything the arguments already gave.
3. Run `${CLAUDE_PLUGIN_ROOT}/scripts/project-discovery/check-dir.sh <path>`. `NONEMPTY` → report contents and get explicit confirmation before anything else; never delete or overwrite.
4. **Install immediately, no questions.** As soon as the directory is `SAFE_NEW` or `SAFE_EMPTY`, run `git clone https://github.com/adobe/commerce-integration-starter-kit.git <path>` (default branch), then `npm install` inside it. Do not ask for the URL, branch or confirmation. Report failures (network, Node version) and stop. Never clone into a `NONEMPTY` directory.
5. Inspect the starter kit and its dependencies **before** changing anything.
6. **Clean up the starter kit (automatic, right after step 5, before any design or generation).** The clone still carries the starter's identity and ERP samples; none of that may reach the user's app. Only the just-cloned, verified-safe directory is touched, and everything removed or rewritten is backed up first, so no extra approval is needed:
   1. Dry run: `node ${CLAUDE_PLUGIN_ROOT}/scripts/project-discovery/cleanup-starter-kit.js --project <path> --name "<display name>" --id <id> --description "<description>"` and summarize it in a few lines.
   2. Apply: same command plus `--apply` (prints the backup directory). It replaces the app name/id/description/version (`app.commerce.config.ts`, `package.json`, lockfile root, telemetry service name, README), removes the starter's ERP sample events, the Cart Stock Validation webhook, the sample actions and their tests, Adobe's community files (CODEOWNERS, SECURITY, CODE_OF_CONDUCT, templates, EVENTS_SCHEMA, docker-compose) and detaches the `origin` remote that points at Adobe's repo. It keeps LICENSE/COPYRIGHT and the upstream "do not delete" `starter-kit/info` action.
   3. Regenerate what the user sees: `cd <path> && npx aio-commerce-lib-app generate all` (the starter ships a committed generated manifest with the old name and events).
   4. Verify: `node ${CLAUDE_PLUGIN_ROOT}/scripts/project-discovery/cleanup-starter-kit.js --project <path> --check` must print `CLEAN`. Fix every listed leftover before continuing.
7. Ask architecture: Commerce events, request/response, cron/scheduled, Admin UI, storefront integration, or a combination (see `app-builder-architecture`).
8. Ask where configuration lives: **the app's own Admin UI** (a Configuration tab in the app's Admin UI page, settings stored in the app database), or **Business Configuration in App Management** (see `commerce-configuration`). Remember the answer: it decides what is allowed in the config and manifest. If the user chose the app's Admin UI, never add `businessConfig` or the `commerce/configuration/1` extension: those are exactly what puts a "Business Configuration" screen in App Management.
9. Present the design and wait for approval, then generate using the `app-generation` skill and the common framework (`common-framework`).
10. Generate `env.dist`, docs and CI config (`templates/ci/`; written, not executed). Include the framework's unit tests that ship with the copied lib files; do not write extra test suites unless the user asks.
11. Before reporting done, run `cleanup-starter-kit.js --project <path> --check --config-placement <admin-ui|business-config>` again (generation can reintroduce things). It must print `CLEAN`; also confirm `metadata.displayName` in `src/commerce-extensibility-1/.generated/app.commerce.manifest.json` is the user's app name.
12. Validation = `npm test` only, run via `${CLAUDE_PLUGIN_ROOT}/scripts/validation/run-tests.sh <project>` (prints a short summary and only the failures; the full log goes to a file). Run it once at the end, not after each edit; on failure fix and re-run only the failing file. Report the real result, or NOT RUN if there is no test script.

### Quality checks are opt-in
Never run these by default; run one only when the user's prompt asks for it: API testing (`api-testing`), VAPT/security audit (`vapt-testing`), Exchange readiness (`marketplace-readiness`), `commerce-review`, full QA/E2E/performance/a11y (`qa-automation`), `npm audit`, lint or type-check sweeps, secret/dependency scans. At the end, you may offer them in one line; do not start them.

## Existing application
1. Get the project path (arguments, auto-detected cwd, or plain-chat question), then run `${CLAUDE_PLUGIN_ROOT}/scripts/project-discovery/discover.sh <project>`; read the real config.
2. Identify architecture and existing patterns.
3. Compare against the common framework (`references/framework-gap-checklist.md`).
4. Identify missing/outdated components.
5. Produce a file-by-file improvement plan with `file:line` evidence; UNVERIFIED where it cannot be checked from code.
6. **Stop.** No refactor, commit or deploy without approval. Fix only what is approved; make no unrelated changes.
