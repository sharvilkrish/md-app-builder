# md-app-builder

Internal Claude Code plugin for Adobe Commerce App Builder development, QA, security and Exchange Marketplace readiness. Distributed through a private Git repository; no paid hosting.

## Responsibilities
| Layer | Holds |
| :-- | :-- |
| Plugin (skills, agents, hooks) | Instructions, orchestration, checklists |
| Common framework (`templates/`, `scripts/`) | Tested reusable code |
| Adobe starter kit | Upstream foundation (never forked) |
| Local project | The actual app |

The plugin instructs and orchestrates; the common framework implements.

## Entry points
- `/md-app-builder:md-app-builder` — create / audit / extend / review an app
- `/md-app-builder:md-aio-cmd` — AIO CLI and read-only DB operations

Bare `/md-app-builder` and `/md-aio-cmd`: run `scripts/install-aliases.sh` once per machine.

## Layout
`.claude-plugin/` manifest · `skills/` workflows · `agents/` subagents · `hooks/` lifecycle hooks · `scripts/` executables (no `bin/`) · `templates/` generation templates · `qa/` QA and security docs · `docs/` team docs · `examples/`.

## Develop
```bash
./scripts/validate-structure.sh
claude plugin validate .
claude --plugin-dir .
```
See `docs/INSTALLATION.md`, `docs/CONTRIBUTING.md`.



## Install (team)
```bash
claude plugin marketplace add https://gitlab.example.com/team/md-app-builder-marketplace.git
claude plugin install md-app-builder@company-internal --scope user
```
### Install directly from this repo
No team marketplace yet? The repo root is itself a marketplace named `md-app-builder-local` (note: not `company-internal`):
```bash
claude plugin marketplace add https://github.com/sharvilkrish/md-app-builder
claude plugin install md-app-builder@md-app-builder-local --scope user
```
Update: `claude plugin marketplace update md-app-builder-local && claude plugin update md-app-builder@md-app-builder-local`.
`@company-internal` works only after you create the team marketplace from `dist-marketplace/`.

Install at **user (root) level** (`--scope user`), not per project. Manual install options (clone + local marketplace, or `--plugin-dir`): `docs/INSTALLATION.md`.
Marketplace template: `dist-marketplace/`. Rollout steps: `docs/ROLLOUT.md`. Hooks/CI: `docs/CI-AND-HOOKS.md`.

## Skills
Entry: `md-app-builder`, `md-aio-cmd`. Knowledge: `app-builder-architecture`, `commerce-configuration`, `commerce-review`, `common-framework`, `association-cache-recovery`. Operations: `app-generation`, `aio-cli`, `database-readonly`. Quality: `qa-automation`, `api-testing`, `vapt-testing`, `marketplace-readiness`.

QA reports: QA/E2E runs go through `scripts/validation/run-with-allure.sh <project>`, which saves `allure-report/` and opens it in the browser (what is covered: `qa/QA-STRATEGY.md`).

Framework and DB-guard tests: `npm install && npm test` (dev only).
