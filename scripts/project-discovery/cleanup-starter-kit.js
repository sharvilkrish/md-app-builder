#!/usr/bin/env node
// Turns a fresh clone of adobe/commerce-integration-starter-kit into the user's own app: replaces the starter's
// identity (name, id, description, version), removes its ERP sample events, webhook, sample actions/tests and
// Adobe community files, and detaches the Adobe git remote. Also verifies (`--check`) that nothing is left over.
//
// Usage:
//   node cleanup-starter-kit.js --project <dir> --name "<Display Name>" --id <slug> --description "<text>"            (dry run)
//   node cleanup-starter-kit.js --project <dir> --name ... --id ... --description ... --apply [--backup <dir>]
//   node cleanup-starter-kit.js --project <dir> --check [--config-placement admin-ui|business-config]
//
// Dry run is the default and changes nothing. `--apply` copies every file it removes or rewrites into a backup
// directory first (printed at the end). Never deletes anything outside <dir>. Exit code of --check: 0 = CLEAN, 1 = leftovers.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

// ERP sample domains that ship with the starter kit (actions under src/*/actions/<d>, tests under test/*/actions/<d>).
export const SAMPLE_DOMAINS = ["customer", "ingestion", "order", "product", "stock", "webhook"];
// Starter-specific files with no meaning in a new app. LICENSE and COPYRIGHT are kept on purpose (upstream Apache-2.0).
export const STARTER_FILES = [
  "EVENTS_SCHEMA.json",
  "docker-compose.yaml",
  "architecture.png",
  "SECURITY.md",
  "CODE_OF_CONDUCT.md",
  ".github/CODEOWNERS",
  ".github/CONTRIBUTING.md",
  ".github/ISSUE_TEMPLATE.md",
  ".github/PULL_REQUEST_TEMPLATE.md",
  ".github/renovate.json",
  ".github/workflows-exmpl",
];
// Kept deliberately: starter-kit/info is marked "DO NOT DELETE" upstream; app-management is generated and required.
export const KEPT_NOTE = ["src/*/actions/starter-kit (upstream 'do not delete' info action)", "LICENSE, COPYRIGHT", ".github/workflows"];

const STARTER_MARKERS = [
  "commerce-integration-starter-kit",
  "Commerce Integration Starter Kit",
  "Enterprise Resource Planning",
  "Cart Stock Validation",
];
const SAMPLE_ACTION_REF = new RegExp(`(?:^|["'/])(?:${["product", "customer", "order", "stock"].join("|")})-(?:commerce|backoffice)/|webhook/check-stock`);
const ID_RE = /^[a-z][a-z0-9-]{2,60}$/;

export const slugify = (name) =>
  String(name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").replace(/^[^a-z]+/, "").slice(0, 60);

export function validateIdentity({ name, id, description }) {
  const errors = [];
  if (!name || !String(name).trim()) errors.push("name is required");
  if (!id || !ID_RE.test(id)) errors.push("id must be lowercase letters, digits and dashes, start with a letter, 3-60 chars");
  if (!description || !String(description).trim()) errors.push("description is required");
  return errors;
}

// ---------- TypeScript config editing (brace matching that skips strings and comments) ----------
function matchClose(src, openIdx) {
  const open = src[openIdx];
  const close = open === "{" ? "}" : open === "[" ? "]" : null;
  if (!close) throw new Error("not a bracket");
  const stack = [close];
  let i = openIdx + 1;
  while (i < src.length && stack.length) {
    const c = src[i];
    const n = src[i + 1];
    if (c === "/" && n === "/") { i = src.indexOf("\n", i); if (i < 0) break; continue; }
    if (c === "/" && n === "*") { i = src.indexOf("*/", i + 2); if (i < 0) break; i += 2; continue; }
    if (c === '"' || c === "'" || c === "`") {
      const q = c;
      i += 1;
      while (i < src.length && src[i] !== q) { if (src[i] === "\\") i += 1; i += 1; }
      i += 1;
      continue;
    }
    if (c === "{") stack.push("}");
    else if (c === "[") stack.push("]");
    else if (c === "}" || c === "]") { if (c !== stack.pop()) throw new Error("unbalanced brackets"); }
    i += 1;
  }
  if (stack.length) throw new Error("unterminated block");
  return i - 1;
}

/** Removes a top-level (2-space indent) property whose value is an object or array, with its trailing comma. */
export function removeTopLevelKey(src, key) {
  const m = new RegExp(`^  ${key}:\\s*([\\[{])`, "m").exec(src);
  if (!m) return { source: src, removed: false };
  const start = m.index;
  const open = start + m[0].length - 1;
  let end = matchClose(src, open) + 1;
  if (src[end] === ",") end += 1;
  if (src[end] === "\n") end += 1;
  return { source: src.slice(0, start) + src.slice(end), removed: true };
}

export function replaceMetadata(src, { name, id, description, version = "1.0.0" }) {
  const { source } = removeTopLevelKey(src, "metadata");
  const block = `  metadata: {\n    description: ${JSON.stringify(description)},\n    displayName: ${JSON.stringify(name)},\n    id: ${JSON.stringify(id)},\n    version: ${JSON.stringify(version)},\n  },\n`;
  const close = source.lastIndexOf("\n});");
  if (close < 0) throw new Error("app.commerce.config.ts: could not find the end of defineConfig({...})");
  return `${source.slice(0, close + 1)}${block}${source.slice(close + 1)}`;
}

export function stripStarterConfig(src, identity) {
  let out = src;
  const removed = [];
  for (const key of ["eventing", "webhooks", "businessConfig"]) {
    const r = removeTopLevelKey(out, key);
    if (r.removed) removed.push(key);
    out = r.source;
  }
  out = replaceMetadata(out, identity);
  // The starter's `field()` helper is only used by its events; drop it when nothing uses it any more.
  if (!/\bfield\(/.test(out)) out = out.replace(/^const field = [\s\S]*?\n\n/m, "");
  return { source: out, removed };
}

// ---------- ext.config.yaml ----------
export function stripSamplePackages(yamlText) {
  const domains = SAMPLE_DOMAINS.join("|");
  const removed = [];
  let out = yamlText.replace(
    new RegExp(`^    ([\\w-]+):\\n      license: [^\\n]*\\n      actions:\\n        \\$include: \\./actions/(?:${domains})/[^\\n]*\\n`, "gm"),
    (_m, pkg) => { removed.push(pkg); return ""; },
  );
  // Commented-out sample blocks (the starter ships a disabled `ingestion` package).
  out = out.replace(
    new RegExp(`^    #\\s*([\\w-]+):\\n(?:    #[^\\n]*\\n)*?    #[^\\n]*actions/(?:${domains})/[^\\n]*\\n`, "gm"),
    (_m, pkg) => { removed.push(`${pkg} (commented)`); return ""; },
  );
  return { source: out, removed };
}

// ---------- plan / apply ----------
const exists = (p) => fs.existsSync(p);
const rel = (root, p) => path.relative(root, p) || ".";

function listSampleDirs(root) {
  const found = [];
  for (const base of ["src", "test"]) {
    const baseDir = path.join(root, base);
    if (!exists(baseDir)) continue;
    for (const ext of fs.readdirSync(baseDir)) {
      const actions = path.join(baseDir, ext, "actions");
      if (!exists(actions)) continue;
      for (const d of SAMPLE_DOMAINS) {
        const p = path.join(actions, d);
        if (exists(p)) found.push(p);
      }
    }
  }
  return found;
}

function findExtConfigs(root) {
  const out = [];
  const src = path.join(root, "src");
  if (!exists(src)) return out;
  for (const ext of fs.readdirSync(src)) {
    const p = path.join(src, ext, "ext.config.yaml");
    if (exists(p)) out.push(p);
  }
  return out;
}

const gitOriginUrl = (root) => {
  if (!exists(path.join(root, ".git"))) return null;
  try { return execFileSync("git", ["-C", root, "remote", "get-url", "origin"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); }
  catch { return null; }
};
const isAdobeStarter = (url) => /adobe\/commerce-integration-starter-kit/i.test(url ?? "");

export function planCleanup(root, identity) {
  const actions = [];
  const configPath = path.join(root, "app.commerce.config.ts");
  if (exists(configPath)) {
    const original = fs.readFileSync(configPath, "utf8");
    const { source, removed } = stripStarterConfig(original, identity);
    actions.push({ type: "write", file: configPath, content: source, note: `metadata -> "${identity.name}" (${identity.id}); removed: ${removed.join(", ") || "nothing"}` });
  }
  for (const ext of findExtConfigs(root)) {
    const { source, removed } = stripSamplePackages(fs.readFileSync(ext, "utf8"));
    if (removed.length) actions.push({ type: "write", file: ext, content: source, note: `removed sample packages: ${removed.join(", ")}` });
  }
  for (const d of listSampleDirs(root)) actions.push({ type: "remove", file: d, note: "ERP sample" });
  for (const f of STARTER_FILES) if (exists(path.join(root, f))) actions.push({ type: "remove", file: path.join(root, f), note: "starter-specific file" });

  const pkgPath = path.join(root, "package.json");
  if (exists(pkgPath)) {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
    pkg.name = identity.id;
    pkg.version = "1.0.0";
    pkg.description = identity.description;
    delete pkg.author;
    actions.push({ type: "write", file: pkgPath, content: `${JSON.stringify(pkg, null, 2)}\n`, note: "name, version, description; author removed" });
  }
  const lockPath = path.join(root, "package-lock.json");
  if (exists(lockPath)) {
    const lock = JSON.parse(fs.readFileSync(lockPath, "utf8"));
    lock.name = identity.id;
    lock.version = "1.0.0";
    if (lock.packages?.[""]) { lock.packages[""].name = identity.id; lock.packages[""].version = "1.0.0"; delete lock.packages[""].author; }
    actions.push({ type: "write", file: lockPath, content: `${JSON.stringify(lock, null, 2)}\n`, note: "lockfile root name and version (dependencies untouched)" });
  }
  const tel = path.join(root, "src", "telemetry.js");
  if (exists(tel)) {
    const t = fs.readFileSync(tel, "utf8");
    const next = t.replace(/serviceName:\s*"commerce-integration-starter-kit"/, `serviceName: ${JSON.stringify(identity.id)}`).replace("used within the Starter Kit to", "used within this app to");
    if (next !== t) actions.push({ type: "write", file: tel, content: next, note: "telemetry service name" });
  }
  if (exists(path.join(root, "README.md"))) {
    actions.push({ type: "write", file: path.join(root, "README.md"), content: readmeFor(identity), note: "README replaced (starter text removed)" });
  }
  const origin = gitOriginUrl(root);
  if (isAdobeStarter(origin)) actions.push({ type: "git-remote-remove", file: ".git (remote origin)", note: `origin points at Adobe's starter kit (${origin}); add your own remote afterwards` });
  return actions;
}

export const readmeFor = ({ name, description }) => `# ${name}\n\n${description}\n\n## Develop\n\n\`\`\`bash\nnpm install\nnpm test\naio app build   # local build, no deploy\n\`\`\`\n\nCopy \`env.dist\` to \`.env\` and fill in the names listed there (never commit \`.env\`).\n\n## License\n\nStarted from Adobe's App Builder integration starter kit (Apache-2.0); see LICENSE and COPYRIGHT.\n`;

function backup(root, backupDir, file) {
  if (!exists(file) || file.startsWith(".git")) return;
  const dest = path.join(backupDir, rel(root, file));
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.cpSync(file, dest, { recursive: true });
}

export function applyCleanup(root, actions, backupDir) {
  for (const a of actions) {
    if (a.type === "git-remote-remove") {
      execFileSync("git", ["-C", root, "remote", "remove", "origin"], { stdio: "ignore" });
      continue;
    }
    // Safety: only ever touch paths inside the project.
    if (!path.resolve(a.file).startsWith(`${path.resolve(root)}${path.sep}`)) throw new Error(`refusing to touch outside project: ${a.file}`);
    backup(root, backupDir, a.file);
    if (a.type === "remove") fs.rmSync(a.file, { recursive: true, force: true });
    else fs.writeFileSync(a.file, a.content);
  }
}

// ---------- verification ----------
const SCAN_FILES = ["package.json", "app.commerce.config.ts", "app.config.yaml", "install.yaml", "env.dist", "README.md"];
function walk(dir, out = []) {
  if (!exists(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", "dist", ".git", ".parcel-cache", ".generated"].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(js|ts|tsx|jsx|yaml|yml|json)$/.test(e.name)) out.push(p);
  }
  return out;
}

export function checkLeftovers(root, { configPlacement } = {}) {
  const findings = [];
  const add = (what, where) => findings.push({ what, where });
  for (const d of listSampleDirs(root)) add("ERP sample directory still present", rel(root, d));
  for (const f of STARTER_FILES) if (exists(path.join(root, f))) add("starter-specific file still present", f);
  const origin = gitOriginUrl(root);
  if (isAdobeStarter(origin)) add("git remote 'origin' still points at Adobe's starter kit", ".git");

  const files = [...SCAN_FILES.map((f) => path.join(root, f)), ...walk(path.join(root, "src")), ...walk(path.join(root, "test")), ...walk(path.join(root, "scripts"))]
    .filter((f) => exists(f) && fs.statSync(f).isFile());
  for (const f of files) {
    const text = fs.readFileSync(f, "utf8");
    for (const m of STARTER_MARKERS) if (text.includes(m)) add(`starter text "${m}"`, rel(root, f));
    if (/app\.commerce\.config\.ts$|ext\.config\.yaml$/.test(f) && SAMPLE_ACTION_REF.test(text)) add("sample event/webhook action still referenced", rel(root, f));
  }
  const cfg = path.join(root, "app.commerce.config.ts");
  if (exists(cfg) && configPlacement === "admin-ui") {
    if (/^  businessConfig:/m.test(fs.readFileSync(cfg, "utf8"))) add("businessConfig defined although configuration lives in the app's Admin UI", "app.commerce.config.ts");
    const appCfg = path.join(root, "app.config.yaml");
    if (exists(appCfg) && /commerce\/configuration\/1/.test(fs.readFileSync(appCfg, "utf8"))) add("commerce/configuration/1 (Business Configuration) extension registered although configuration lives in the app's Admin UI", "app.config.yaml");
    if (exists(path.join(root, "src", "commerce-configuration-1"))) add("Business Configuration extension folder present", "src/commerce-configuration-1");
  }
  // Generated manifest, when it exists: the user sees these names in App Management / Commerce Admin.
  const manifest = path.join(root, "src", "commerce-extensibility-1", ".generated", "app.commerce.manifest.json");
  if (exists(manifest)) {
    const text = fs.readFileSync(manifest, "utf8");
    for (const m of STARTER_MARKERS) if (text.includes(m)) add(`starter text "${m}" in generated manifest (re-run: npx aio-commerce-lib-app generate all)`, rel(root, manifest));
    if (configPlacement === "admin-ui" && /"businessConfig"|"schema"\s*:\s*\[/.test(text)) add("generated manifest still has business configuration (re-run generate)", rel(root, manifest));
  }
  return findings;
}

// ---------- CLI ----------
function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (!a.startsWith("--")) { args._.push(a); continue; }
    const key = a.slice(2);
    if (["apply", "check"].includes(key)) args[key] = true;
    else args[key] = argv[++i];
  }
  return args;
}

function main(argv) {
  const args = parseArgs(argv);
  const root = args.project ? path.resolve(args.project) : null;
  if (!root || !exists(root) || !fs.statSync(root).isDirectory()) { console.error("ERROR: --project <existing directory> is required"); return 2; }

  if (args.check) {
    const findings = checkLeftovers(root, { configPlacement: args["config-placement"] });
    if (!findings.length) { console.log("CLEAN: no starter-kit leftovers found"); return 0; }
    console.log(`LEFTOVERS: ${findings.length}`);
    for (const f of findings) console.log(`  - ${f.what}  [${f.where}]`);
    return 1;
  }

  const identity = { name: args.name, id: args.id ?? (args.name ? slugify(args.name) : undefined), description: args.description };
  const errors = validateIdentity(identity);
  if (errors.length) { console.error(`ERROR: ${errors.join("; ")}`); return 2; }
  if (!exists(path.join(root, "app.commerce.config.ts")) && !exists(path.join(root, "package.json"))) { console.error("ERROR: this does not look like an App Builder starter kit project"); return 2; }

  const actions = planCleanup(root, identity);
  console.log(`${args.apply ? "APPLYING" : "DRY RUN (nothing changed; add --apply)"}: ${actions.length} changes in ${root}`);
  for (const a of actions) console.log(`  ${a.type.padEnd(17)} ${a.type === "git-remote-remove" ? ".git" : rel(root, a.file)}  - ${a.note}`);
  console.log(`  kept              ${KEPT_NOTE.join("; ")}`);
  if (!args.apply) return 0;

  const backupDir = path.resolve(args.backup ?? path.join(os.tmpdir(), `starter-kit-cleanup-${identity.id}-${Date.now()}`));
  if (backupDir.startsWith(`${root}${path.sep}`)) { console.error("ERROR: --backup must be outside the project"); return 2; }
  applyCleanup(root, actions, backupDir);
  console.log(`DONE. Backup of everything removed or rewritten: ${backupDir}`);
  console.log("Next: re-run `npx aio-commerce-lib-app generate all`, then `--check` to confirm CLEAN.");
  return 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) process.exit(main(process.argv.slice(2)));
