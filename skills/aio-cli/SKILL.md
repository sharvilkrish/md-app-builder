---
name: aio-cli
description: Safely inspect and use the installed Adobe I/O (aio) CLI for context, deploy, logs and undeploy. Used by md-aio-cmd.
disable-model-invocation: true
---

# aio CLI

- Detect: `${CLAUDE_PLUGIN_ROOT}/scripts/aio-cli/detect.sh [subcommand…]` shows the installed version and real help.
- Redact: pipe output through `${CLAUDE_PLUGIN_ROOT}/scripts/aio-cli/redact.sh`.
- Do not use commands that print credentials (e.g. dumping full config) unless redacted and necessary.
- State-changing commands (deploy, undeploy, workspace/org/project selection, provisioning) need the user to see exactly what will run and confirm. Undeploy and DB provisioning always need explicit confirmation.
- Never change org/project/workspace selection silently; report the current selection first.
