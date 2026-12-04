---
name: aio-cli
description: Safely inspect and use the installed Adobe I/O (aio) CLI for context, deploy, logs and undeploy. Used by md-aio-cmd.
disable-model-invocation: true
---

# aio CLI

- **Commands come from `${CLAUDE_PLUGIN_ROOT}/skills/aio-cli/references/commands.md` first** (verified aio 11.2.0 incl. all `aio app db` commands, read-only vs state-changing). Never web-search for aio commands; do not run `--help` for anything listed there.
- Detect (only for commands missing from the cheat sheet, or if `aio --version` is not 11.2.0): `${CLAUDE_PLUGIN_ROOT}/scripts/aio-cli/detect.sh [subcommand…]` shows the installed version and real help.
- Redact: pipe output through `${CLAUDE_PLUGIN_ROOT}/scripts/aio-cli/redact.sh`.
- Do not use commands that print credentials (e.g. dumping full config) unless redacted and necessary.
- State-changing commands (deploy, undeploy, workspace/org/project selection, provisioning) need the user to see exactly what will run and confirm. Undeploy and DB provisioning always need explicit confirmation.
- Never change org/project/workspace selection silently; report the current selection first.
- **Switching workspace** (e.g. Stage <-> Production/B2B): use `${CLAUDE_PLUGIN_ROOT}/scripts/aio-cli/switch-workspace.sh <app-dir> [<workspace>] [--confirm]`. No name = status + list. A name without `--confirm` = dry run. Show the dry run, get the user's confirmation, then re-run with `--confirm`. Never deploy as part of a switch.
