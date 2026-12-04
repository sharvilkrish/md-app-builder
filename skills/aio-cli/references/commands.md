# aio CLI command cheat sheet

Verified against `@adobe/aio-cli/11.2.0`. Use these directly: do NOT web-search and do NOT run `--help` for commands listed here.
Only if a command/flag is missing, or `aio --version` differs from 11.2.0, run `scripts/aio-cli/detect.sh <subcommand>` for that one command.
Always pipe output through `scripts/aio-cli/redact.sh`. Prefer `--json` and `-l`/`--limit` to keep output small.

Legend: **R** read-only (run freely) · **W** changes state (show command, get confirmation) · **X** destructive (explicit confirmation, never in production)

## Context
| | Command |
|---|---|
| R | `aio console where` (current org/project/workspace; `-j` json) |
| R | `aio console org list` · `aio console project list [--orgId <id>]` · `aio console workspace list [--orgId <id> --projectId <id>]` |
| R | `aio app info --mask` (settings in use; keep `--mask`) |
| R | `aio app list` (components) · `aio app get-url [ACTION] [--cdn] -j` (action URLs) |

| W | `scripts/aio-cli/switch-workspace.sh <app-dir> <workspace> [--confirm]` (switch workspace: dry run first, `--confirm` backs up `.aio`/`.env`, runs `aio app use --workspace <name> --merge --no-input`, verifies) |
| R | `scripts/aio-cli/switch-workspace.sh <app-dir>` (current selection + available workspaces) |

Never run `aio console org|project|workspace select` or `aio app use` directly (W). Use `switch-workspace.sh`: it rewrites `.aio` and `AIO_runtime_*` in `.env`, so the CLI context and the app files stay in step.

## Build / deploy / logs
| | Command |
|---|---|
| R | `aio app logs -a <action> -l <1-50> -r` (`-r` strips timestamps; avoid `-t/-w/-o`: they stream forever) |
| W | `aio app build` · `aio app deploy` |
| W | `aio app deploy -a <action>` (one action; sets no-publish) · `-e <extension>` (one extension) |
| W | `aio app deploy --no-publish --no-web-assets` (actions only, skip Exchange publish) |
| W | `aio app deploy --force-deploy` / `--force-publish` / `--force-events` (override protections; explain first) |
| X | `aio app undeploy` (add `-e <ext>`, `--no-events`, `--no-web-assets` to narrow) · `--force-unpublish` |
| R | `aio app test` (runs project tests; prefer `scripts/validation/run-tests.sh`) |

## App Builder Database (`aio app db`, alias `col`/`doc`/`idx`)
Global flags on every db command: `--json`, `--region amer|emea|apac|aus` (default `AIO_DB_REGION` or amer; `app.config.yaml` wins).
Filters/specs are JSON **strings** in single quotes. Max 100 docs per `find`.

### Read-only (use freely)
```
aio app db ping --json
aio app db status [--watch] --json
aio app db stats [--scale 1024] --json
aio app db org stats --json                      # org-wide stats
aio app db collection list [-i|--info] --json    # alias: aio app db show collections
aio app db collection stats <collection> --json
aio app db index list <collection> --json
aio app db document count <collection> ['<filter>'] --json
aio app db document find <collection> '<filter>' [-l 20] [-s 0] [-o '{"field":-1}'] [-p '{"f1":1,"f2":0}'] --json
```
Examples: `aio app db doc find orders '{"status":"pending"}' -o '{"orderDate":-1}' -l 10 -p '{"status":1,"orderDate":1}' --json`
Token tips: always set `-l` small (5–20) and `-p` to only the fields you need; use `count` before `find`; never `find '{}'` without `-l`.
Never put `$where`, `$function`, `$out`, `$merge`, `$set`, `$unset`, `$inc`, `$push`, `$pull`, `$rename`, `$currentDate` in a filter. Redact emails/phones/addresses/tokens before showing results.

### Provisioning (W: validate region, show command, confirm; run separately from inspection)
```
aio app db provision [--region amer|emea|apac|aus] [--json]     # without -y it asks; do not pass -y unless the user confirmed
```

### Prohibited (never run, even if asked: explain and decline)
`document insert|update|replace|delete`, `collection create|rename|drop`, `index create|drop`, `aio app db delete`.

## Output & safety reminders
- Never print credentials/tokens (`aio config get`/`list` dumps, `.aio`, `.env`).
- Report the real exit code/result; if `aio` is missing say BLOCKED.
