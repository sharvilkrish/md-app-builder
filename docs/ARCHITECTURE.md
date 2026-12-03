# Architecture

Layers: plugin (instructions) → common framework (tested code) → Adobe starter kit (upstream) → local project.

## Safety rules (permanent)
1. Never expose IMS tokens, client secrets, private keys, DB credentials or customer data.
2. Never silently change Commerce org/project/workspace associations.
3. Never run DB write operations through `/md-aio-cmd`.
4. Never provision a DB or undeploy without explicit confirmation.
5. Never assume AIO CLI flags; inspect installed help.
6. Never assume an ACCS API, event or SDK method exists without verification.
7. Never copy framework code blindly into an existing app.
8. Never claim QA/VAPT passed without execution evidence.
9. Never run active security tests against production or unauthorised systems.
10. Never make unrelated changes when fixing an existing app.
11. Never delete/overwrite an existing directory during generation without confirmation.
12. Never mark a Marketplace item verified when it needs deployment evidence or manual review.
