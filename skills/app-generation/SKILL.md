---
name: app-generation
description: Generate application code, tests, env.dist, docs and CI for an approved App Builder design from the starter kit plus common framework. Used by md-app-builder.
disable-model-invocation: true
---

# App generation

Precondition: the user approved a design (architecture profile, config placement) and the target directory was verified safe.

1. Inspect the cloned starter kit (module system, Node version, existing lib/, tests, lint).
2. Copy/adapt only the framework pieces needed from `${CLAUDE_PLUGIN_ROOT}/templates/app-builder/lib/` (see `common-framework`), converting to the project's module style. Include `association.js` + refresh action + install step whenever the app resolves a Commerce instance.
3. Generate actions per the chosen profile; set `require-adobe-auth` deliberately for each; no `Access-Control-*` headers; JSON errors via `errors.js`.
4. Generate unit tests alongside each action/lib; port framework tests that apply.
5. Write `env.dist` (names, no values), README (setup, config, operation, troubleshooting, uninstall), CHANGELOG, and CI from `${CLAUDE_PLUGIN_ROOT}/templates/ci/`.
6. Do not deploy, commit or provision. Report what was generated and what validation actually ran.
