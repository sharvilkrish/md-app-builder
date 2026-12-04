---
name: database-readonly
description: Inspect an App Builder database read-only (collections, counts, find, indexes, schema) through the code-enforced guard; provisioning needs confirmation.
disable-model-invocation: true
---

# Read-only database

Use `${CLAUDE_PLUGIN_ROOT}/scripts/database-readonly/guard.js` (`createReadOnlyDb(backend).run(op, args)`).

- Allowed: `listCollections`, `count`, `find`, `indexes`, `schema`. Anything else throws.
- Filters containing write/code operators (`$where`, `$out`, `$merge`, `$set`…) are rejected; results capped at 100 documents; sensitive fields (tokens, secrets, emails, phones, addresses…) redacted.
- Command syntax for every `aio app db` read command (collection list/stats, index list, document count/find, status, stats, ping) is in `${CLAUDE_PLUGIN_ROOT}/skills/aio-cli/references/commands.md`: use it, no web search, no re-reading `--help`. The backend adapter must expose only read methods; if the installed CLI version differs from 11.2.0, check just the affected command — and use read-only credentials where supported.
- Exports contain only redacted results.
- Provisioning is state-changing: validate region and project configuration, show the planned operation, require explicit confirmation, run separately from inspection.
- Never perform writes. If the user asks, decline and explain.
