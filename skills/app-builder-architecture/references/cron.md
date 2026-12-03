# Cron / scheduled profile
- Alarm trigger + rule in `ext.config.yaml`; actions must be idempotent and bounded in runtime.
- Hourly backstop `refresh-association-cache` is required in every app that resolves a Commerce instance.
- Log start, outcome, duration; never throw out of a scheduled run without logging.
- Long jobs: chunk work and persist progress (App Builder DB / State) rather than relying on a single invocation.
