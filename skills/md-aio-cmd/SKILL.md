---
name: md-aio-cmd
description: Run AIO CLI and read-only database operations for an App Builder project. Run explicitly.
disable-model-invocation: true
---

# md-aio-cmd

Safety is enforced by scripts; instructions here are the second line of defence.

1. **Project**: if the cwd is not the app (no `app.config.yaml`), ask for the path. Run `${CLAUDE_PLUGIN_ROOT}/scripts/project-discovery/discover.sh <path>`.
2. **AIO**: `${CLAUDE_PLUGIN_ROOT}/scripts/aio-cli/detect.sh` for version; for any command first run `detect.sh <subcommand>` to read the *installed* help. Never assume flags. Pipe all CLI output through `${CLAUDE_PLUGIN_ROOT}/scripts/aio-cli/redact.sh`.
3. **Context**: show selected org/project/workspace only (no credentials); follow `aio-cli`.
4. **Deploy / logs**: only commands and options present in the installed help. Say what will change before deploying.
5. **Undeploy**: explain impact, require explicit confirmation.
6. **DB provisioning**: validate region/project config, show the planned operation, require explicit confirmation (follow `database-readonly`).
7. **DB inspection**: only through the read-only guard (`scripts/database-readonly/guard.js`): listCollections, count, find, indexes, schema.
8. **DB mutation**: prohibited — no insert, update, delete, drop, or any write, even if asked.
Never silently change org/project/workspace selection. Never print secrets.
