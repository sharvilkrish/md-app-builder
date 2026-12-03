# Admin UI profile
- Built with the Admin UI SDK / App Management registration; calls actions with the IMS token from the host.
- Handle 401 in the UI: refresh token and retry once, then show a clear error.
- No secrets in `web-src`; all privileged calls go through authenticated actions.
- Accessibility: run axe-core on key screens (see `qa-automation`).
