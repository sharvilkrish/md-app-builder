---
name: md-aio-cmd
description: Run AIO CLI and read-only database operations for an App Builder project. Run explicitly.
disable-model-invocation: true
---

# md-aio-cmd

## How to ask (applies to every question in this skill)
- **Arguments first:** read `$ARGUMENTS` (e.g. `/path/to/app audit`) and skip any question it already answers.
- **Auto-detect first:** if the current directory contains `app.config.yaml`, propose it ("Found an App Builder app at <path>. Use it?") as a yes/no choice instead of asking for a path.
- **Free text goes in plain chat:** for a path, project name or feature description, write the question as a normal message, then stop and wait for the user's reply. Do NOT use AskUserQuestion for these.
- **AskUserQuestion is for real choices only** (intent, architecture, config placement, confirmations). Never add an "Other" option: the tool already provides a typing box.
- **Never block on "not decided yet":** continue with the steps that don't need the answer and ask again once there is something concrete to react to.

Safety is enforced by scripts; instructions here are the second line of defence.

1. **Project**: if the cwd is not the app (no `app.config.yaml`), ask for the path in plain chat. Run `${CLAUDE_PLUGIN_ROOT}/scripts/project-discovery/discover.sh <path>`.
2. **AIO**: take commands and flags from `${CLAUDE_PLUGIN_ROOT}/skills/aio-cli/references/commands.md` (no web search, no `--help` for listed commands). Run `detect.sh` only to check `aio --version` against 11.2.0, or for a command that is not in the sheet. Never invent flags. Pipe all CLI output through `${CLAUDE_PLUGIN_ROOT}/scripts/aio-cli/redact.sh`.
3. **Context**: show selected org/project/workspace only (no credentials); follow `aio-cli`.
4. **Deploy / logs**: only commands and options present in the installed help. Say what will change before deploying.
4a. **Switch workspace** ("switch to stage", "use production workspace"): run `switch-workspace.sh <app> ` to show the current selection and the available workspaces, then run it with the chosen name (dry run), show the user exactly what will change (`.aio`, `AIO_runtime_*` in `.env`; `.env.secrets` untouched), and only after confirmation re-run with `--confirm`. Afterwards remind the user to check service subscriptions and `.env.secrets` for that workspace. Deploying is a separate confirmed step.
5. **Undeploy**: explain impact, require explicit confirmation.
6. **DB provisioning**: validate region/project config, show the planned operation, require explicit confirmation (follow `database-readonly`).
7. **DB inspection**: use the read-only commands in the cheat sheet (`aio app db ... --json`, small `-l`, narrow `-p`), or the read-only guard (`scripts/database-readonly/guard.js`): listCollections, count, find, indexes, schema.
8. **DB mutation**: prohibited — no insert, update, delete, drop, or any write, even if asked.
Never silently change org/project/workspace selection. Never print secrets.
