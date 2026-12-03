# Events profile
- Registrations in `ext.config.yaml`/events config; one action per event type; actions must be idempotent (events can be redelivered).
- Verify the Commerce event name and payload shape against the instance before coding.
- Validate event signature/auth as supported; never fail open when a secret is missing.
- Return fast; push heavy work to a queue/cron action. Log action status and duration (framework `withActionTrace`).
- Resolve the Commerce instance via the association (`getCommerceInstance`) guarded by `ensureFreshAssociation`.
