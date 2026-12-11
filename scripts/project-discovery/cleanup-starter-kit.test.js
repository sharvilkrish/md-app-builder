import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  applyCleanup, checkLeftovers, planCleanup, removeTopLevelKey, slugify, stripSamplePackages, stripStarterConfig, validateIdentity,
} from "./cleanup-starter-kit.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const FIXTURE = path.join(here, "fixtures", "starter-kit");
const identity = { name: "Price Drop Alerts", id: "price-drop-alerts", description: "Emails shoppers when a product reaches their price." };

function makeProject() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "sk-test-"));
  fs.cpSync(FIXTURE, root, { recursive: true });
  fs.mkdirSync(path.join(root, "src/commerce-extensibility-1"), { recursive: true });
  fs.renameSync(path.join(root, "ext.config.yaml"), path.join(root, "src/commerce-extensibility-1/ext.config.yaml"));
  for (const d of ["customer", "ingestion", "order", "product", "stock", "webhook", "starter-kit", "admin"]) {
    fs.mkdirSync(path.join(root, "src/commerce-extensibility-1/actions", d), { recursive: true });
    fs.writeFileSync(path.join(root, "src/commerce-extensibility-1/actions", d, "index.js"), "export {};\n");
    fs.mkdirSync(path.join(root, "test/commerce-extensibility-1/actions", d), { recursive: true });
    fs.writeFileSync(path.join(root, "test/commerce-extensibility-1/actions", d, "x.test.js"), "");
  }
  fs.writeFileSync(path.join(root, "package-lock.json"), JSON.stringify({ name: "@adobe/commerce-integration-starter-kit", version: "4.0.0", lockfileVersion: 3, packages: { "": { name: "@adobe/commerce-integration-starter-kit", version: "4.0.0", dependencies: { a: "^1" } }, "node_modules/a": { version: "1.0.0" } } }));
  for (const f of ["EVENTS_SCHEMA.json", "docker-compose.yaml", "architecture.png", "SECURITY.md", "CODE_OF_CONDUCT.md", "LICENSE", "COPYRIGHT", ".github/CODEOWNERS", ".github/CONTRIBUTING.md", ".github/workflows/ci.yml"]) {
    fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true });
    fs.writeFileSync(path.join(root, f), "x");
  }
  return root;
}
const read = (root, f) => fs.readFileSync(path.join(root, f), "utf8");

describe("identity", () => {
  test("slugify", () => {
    expect(slugify("Price Drop Alerts!")).toBe("price-drop-alerts");
    expect(slugify("  9 Lives  App ")).toBe("lives-app");
  });
  test("validation", () => {
    expect(validateIdentity(identity)).toEqual([]);
    expect(validateIdentity({ name: "", id: "Bad Id", description: "" }).length).toBe(3);
  });
});

describe("config editing", () => {
  const src = fs.readFileSync(path.join(FIXTURE, "app.commerce.config.ts"), "utf8");
  test("fixture really is the starter kit", () => {
    expect(src).toContain("Commerce Integration Starter Kit");
    expect(src).toMatch(/^  eventing:/m);
    expect(src).toMatch(/^  webhooks:/m);
  });
  test("removes eventing and webhooks, rewrites metadata, keeps valid structure", () => {
    const { source, removed } = stripStarterConfig(src, identity);
    expect(removed).toEqual(["eventing", "webhooks"]);
    expect(source).not.toMatch(/Starter Kit|Cart Stock|observer\.|field\(/);
    expect(source).toContain('displayName: "Price Drop Alerts"');
    expect(source).toContain('id: "price-drop-alerts"');
    expect(source).toContain("import { defineConfig }");
    expect(source.trimEnd().endsWith("});")).toBe(true);
    expect((source.match(/\{/g) || []).length).toBe((source.match(/\}/g) || []).length);
  });
  test("brace matcher ignores brackets inside strings and comments", () => {
    const s = 'export default defineConfig({\n  eventing: {\n    a: "}{", // ]\n    b: `x}`,\n  },\n  keep: { a: 1 },\n});\n';
    const r = removeTopLevelKey(s, "eventing");
    expect(r.removed).toBe(true);
    expect(r.source).toContain("keep: { a: 1 }");
    expect(r.source).not.toContain("eventing");
  });
  test("also removes businessConfig if present and leaves other keys", () => {
    const s = 'defineConfig({\n  adminUi: {\n    x: 1,\n  },\n  businessConfig: {\n    schema: [],\n  },\n  metadata: {\n    id: "a",\n  },\n});\n';
    const { source, removed } = stripStarterConfig(s, identity);
    expect(removed).toEqual(["businessConfig"]);
    expect(source).toContain("adminUi");
  });
});

describe("ext.config.yaml", () => {
  const yaml = fs.readFileSync(path.join(FIXTURE, "ext.config.yaml"), "utf8");
  test("removes only the sample packages (including the commented ingestion one)", () => {
    const { source, removed } = stripSamplePackages(yaml);
    expect(removed.length).toBeGreaterThanOrEqual(9);
    for (const keep of ["starter-kit:", "app-management:"]) expect(source).toContain(keep);
    for (const gone of ["product-commerce", "customer-backoffice", "order-commerce", "stock-backoffice", "webhook:"]) expect(source).not.toContain(gone);
    expect(source).not.toMatch(/actions\/(product|customer|order|stock|webhook|ingestion)\//);
  });
});

describe("plan, apply and check", () => {
  test("dry run plans but changes nothing", () => {
    const root = makeProject();
    const before = read(root, "package.json");
    const actions = planCleanup(root, identity);
    expect(actions.length).toBeGreaterThan(10);
    expect(read(root, "package.json")).toBe(before);
    expect(fs.existsSync(path.join(root, "EVENTS_SCHEMA.json"))).toBe(true);
  });

  test("apply cleans everything, keeps what must stay, backs up first, then --check is CLEAN", () => {
    const root = makeProject();
    expect(checkLeftovers(root).length).toBeGreaterThan(5);
    const backup = fs.mkdtempSync(path.join(os.tmpdir(), "sk-backup-"));
    applyCleanup(root, planCleanup(root, identity), backup);

    const pkg = JSON.parse(read(root, "package.json"));
    expect(pkg).toMatchObject({ name: "price-drop-alerts", version: "1.0.0", description: identity.description });
    expect(pkg.author).toBeUndefined();
    const lock = JSON.parse(read(root, "package-lock.json"));
    expect(lock.name).toBe("price-drop-alerts");
    expect(lock.packages[""].name).toBe("price-drop-alerts");
    expect(lock.packages[""].dependencies).toEqual({ a: "^1" });
    expect(lock.packages["node_modules/a"].version).toBe("1.0.0");
    expect(read(root, "README.md")).toContain("# Price Drop Alerts");
    expect(read(root, "src/telemetry.js")).toContain('serviceName: "price-drop-alerts"');

    for (const gone of ["EVENTS_SCHEMA.json", "docker-compose.yaml", "SECURITY.md", ".github/CODEOWNERS", "src/commerce-extensibility-1/actions/product", "test/commerce-extensibility-1/actions/order"]) {
      expect(fs.existsSync(path.join(root, gone))).toBe(false);
    }
    for (const kept of ["LICENSE", "COPYRIGHT", ".github/workflows/ci.yml", "src/commerce-extensibility-1/actions/starter-kit/index.js", "src/commerce-extensibility-1/actions/admin/index.js"]) {
      expect(fs.existsSync(path.join(root, kept))).toBe(true);
    }
    // Everything removed or rewritten was backed up.
    expect(fs.existsSync(path.join(backup, "EVENTS_SCHEMA.json"))).toBe(true);
    expect(fs.existsSync(path.join(backup, "src/commerce-extensibility-1/actions/customer/index.js"))).toBe(true);
    expect(fs.readFileSync(path.join(backup, "package.json"), "utf8")).toContain("commerce-integration-starter-kit");

    expect(checkLeftovers(root, { configPlacement: "admin-ui" })).toEqual([]);
  });

  test("--check flags business configuration when the app's Admin UI was chosen", () => {
    const root = makeProject();
    applyCleanup(root, planCleanup(root, identity), fs.mkdtempSync(path.join(os.tmpdir(), "sk-b-")));
    fs.appendFileSync(path.join(root, "app.config.yaml"), "  commerce/configuration/1:\n    $include: src/commerce-configuration-1/ext.config.yaml\n");
    fs.mkdirSync(path.join(root, "src/commerce-configuration-1"), { recursive: true });
    const what = checkLeftovers(root, { configPlacement: "admin-ui" }).map((f) => f.what).join("|");
    expect(what).toContain("commerce/configuration/1");
    expect(what).toContain("Business Configuration extension folder");
    expect(checkLeftovers(root, { configPlacement: "business-config" })).toEqual([]);
  });

  test("detaches Adobe's git remote but leaves a user's own remote alone", () => {
    const root = makeProject();
    execFileSync("git", ["init", "-q"], { cwd: root });
    execFileSync("git", ["remote", "add", "origin", "https://github.com/adobe/commerce-integration-starter-kit.git"], { cwd: root });
    expect(checkLeftovers(root).some((f) => f.what.includes("git remote"))).toBe(true);
    applyCleanup(root, planCleanup(root, identity), fs.mkdtempSync(path.join(os.tmpdir(), "sk-g-")));
    expect(execFileSync("git", ["remote"], { cwd: root, encoding: "utf8" }).trim()).toBe("");

    const own = makeProject();
    execFileSync("git", ["init", "-q"], { cwd: own });
    execFileSync("git", ["remote", "add", "origin", "git@example.invalid:me/app.git"], { cwd: own });
    expect(planCleanup(own, identity).some((a) => a.type === "git-remote-remove")).toBe(false);
  });

  test("refuses to touch paths outside the project", () => {
    const root = makeProject();
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), "sk-out-"));
    expect(() => applyCleanup(root, [{ type: "remove", file: outside, note: "" }], path.join(os.tmpdir(), "sk-bk"))).toThrow("outside project");
    expect(fs.existsSync(outside)).toBe(true);
  });
});

describe("CLI", () => {
  const cli = path.join(here, "cleanup-starter-kit.js");
  test("dry run exits 0 without changes; missing identity exits 2; --check exits 1 on leftovers", () => {
    const root = makeProject();
    const out = execFileSync("node", [cli, "--project", root, "--name", identity.name, "--id", identity.id, "--description", identity.description], { encoding: "utf8" });
    expect(out).toContain("DRY RUN");
    expect(fs.existsSync(path.join(root, "EVENTS_SCHEMA.json"))).toBe(true);
    expect(() => execFileSync("node", [cli, "--project", root], { stdio: "pipe" })).toThrow();
    let code = 0;
    try { execFileSync("node", [cli, "--project", root, "--check"], { stdio: "pipe" }); } catch (e) { code = e.status; }
    expect(code).toBe(1);
  });
});
