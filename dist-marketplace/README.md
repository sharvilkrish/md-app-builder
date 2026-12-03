# company-internal marketplace (template)

Copy this directory's contents into its own private repository (`md-app-builder-marketplace`), replace the placeholder `url` with the real plugin repository URL, then:

```bash
claude plugin validate .
claude plugin marketplace add https://gitlab.example.com/team/md-app-builder-marketplace.git
claude plugin install md-app-builder@company-internal --scope user
```

Rules: entry `name` must equal the plugin's `plugin.json` name (`md-app-builder`). Do **not** set `version` here — it lives in the plugin's `plugin.json` only. Developers need non-interactive Git access first (see the plugin's `docs/INSTALLATION.md`).

Install at user level (`--scope user`), not project level. Manual alternatives: the plugin's `docs/INSTALLATION.md`.
