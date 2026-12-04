# Installation

**Install at user (root) level, not project level.** The plugin then works in every App Builder repository on your machine, with no per-project setup and no changes to project files. Use `--scope user` (the default for `claude plugin install`). Do not use `--scope project` for this plugin: it would write into each repository's `.claude/settings.json`.

## 1. Non-interactive Git access (do this first)
Claude Code runs `git` with prompts disabled, so credentials must already work.
- **SSH:** key loaded in `ssh-agent` (no passphrase prompt) and the host present in `known_hosts`.
- **HTTPS:** a stored credential. GitHub: `gh auth login && gh auth setup-git`. GitLab: a credential helper holding a token.
- No GitHub SSH key? `export CLAUDE_CODE_PLUGIN_PREFER_HTTPS=1`.
- GitLab/Bitbucket/GHE: always use the full repository URL; `owner/repo` means github.com.

On Team/Enterprise plans, the marketplace can be distributed from claude.ai Organization settings → Plugins & skills, which avoids this step.

## 2. Recommended: team marketplace (user scope)
```bash
claude plugin marketplace add https://gitlab.example.com/team/md-app-builder-marketplace.git
claude plugin install md-app-builder@company-internal --scope user
claude plugin list
```
Update: `claude plugin marketplace update company-internal && claude plugin update md-app-builder@company-internal`, then `/reload-plugins` or restart. Auto-update is off by default; enable it per marketplace in `/plugin`.

### Install directly from this repo
No team marketplace yet? The repo root is itself a marketplace named `md-app-builder-local` (note: not `company-internal`):
```bash
claude plugin marketplace add https://github.com/sharvilkrish/md-app-builder
claude plugin install md-app-builder@md-app-builder-local --scope user
```
Update: `claude plugin marketplace update md-app-builder-local && claude plugin update md-app-builder@md-app-builder-local`.
`@company-internal` works only after you create the team marketplace from `dist-marketplace/`.

## 3. Manual install (no team marketplace needed)
Clone the plugin repository anywhere stable, e.g. `~/tools`:
```bash
git clone https://gitlab.example.com/team/md-app-builder.git ~/tools/md-app-builder
```

**Option A — permanent, user scope (recommended manual route).** The checkout doubles as a local marketplace:
```bash
claude plugin marketplace add ~/tools/md-app-builder --scope user
claude plugin install md-app-builder@md-app-builder-local --scope user
```
Local-path plugins load in place, so update with `git -C ~/tools/md-app-builder pull` and restart Claude Code (or `/reload-plugins`). No version bump is needed for this route.

**Option B — one session only, nothing installed:**
```bash
claude --plugin-dir ~/tools/md-app-builder
```

**Option C — skills only, no plugin machinery (last resort):** copy the skill folders you need into `~/.claude/skills/`. You lose agents, hooks and the `/md-app-builder:` prefix, and updates are manual. Not recommended.

Verify any option: `claude plugin list` (or start Claude Code with the flag) and run `/md-app-builder:md-app-builder`.

**Uninstall:** `claude plugin uninstall md-app-builder` and, if added, `claude plugin marketplace remove <name>`.

## 4. Short commands (`/md-app-builder`, `/md-aio-cmd`)
Plugin skills are always prefixed. For the bare names, run once per machine:
```bash
~/tools/md-app-builder/scripts/install-aliases.sh   # or ./scripts/install-aliases.sh in the checkout
```
It refuses to overwrite any non-alias skill unless `--force`.

## 5. Local development
```bash
claude plugin validate .
claude --plugin-dir .
```
