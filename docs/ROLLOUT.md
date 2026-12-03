# Rollout

1. **Release**: all checks green (`npm test`, `./scripts/validate-structure.sh`, `claude plugin validate .`). Set `version` in `plugin.json`, update `CHANGELOG.md`, merge to `main`, tag `vX.Y.Z` (maintainer action).
2. **Marketplace repo**: create from `dist-marketplace/` (see its README); replace the placeholder plugin URL; validate.
3. **Second-machine test**: a different developer sets up non-interactive Git access, runs `marketplace add` + `install --scope user`, `claude plugin list`, `claude plugin details md-app-builder`, `./scripts/install-aliases.sh`, then `/md-app-builder`. Record problems.
4. **Pilot** on ONE existing app (not a new production one): run `/md-app-builder` → existing application audit; review the improvement plan; apply approved fixes only.
5. **Roll out** to remaining repositories; enable auto-update per marketplace in `/plugin` (off by default) or document manual updates:
   `claude plugin marketplace update company-internal && claude plugin update md-app-builder@company-internal`.
6. **Footprint**: check `claude plugin details md-app-builder` and the Not used recently group; tighten descriptions if needed.

Updates only reach users when `version` changes (bump every release). Local-path marketplaces load files in place and are for development only.
