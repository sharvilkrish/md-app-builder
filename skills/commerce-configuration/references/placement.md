# Placement checklist
- Who edits it (merchant admin vs installer)? Admin → Admin UI; installer/one-time → Business Configuration.
- Needed before first request? → Business Configuration (collected at install).
- Per-store-view scope needed? → Commerce Admin UI config.
- Secret? → neither; use Runtime inputs / `.env`, never expose to UI.
- Document the choice and the reading code path in the app README.
