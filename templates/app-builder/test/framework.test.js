import { jest } from "@jest/globals";
import { redact, Logger, setTraceEnabled, REDACTED } from "../lib/logger.js";
import { jsonError, serverError, commerceError } from "../lib/errors.js";
import { createTokenProvider, withTokenRecovery } from "../lib/token-refresh.js";
import { validateConfig } from "../lib/config.js";
import { verifyWebhookSignature, isOriginAllowed, extractBearerToken } from "../lib/auth.js";
import { parseOrigins, applyRuntimeSettings, validateOperationalSettings, loadRuntimeSettings } from "../lib/runtime-settings.js";
import { withStorefrontCors, effectiveOrigins, originAllowed, adminCorsHeaders } from "../lib/cors.js";
import { resolveStoreScope, scopeLevelKeys, mergeScopedSettings } from "../lib/scope.js";
import { memo, clearMemo } from "../lib/memo.js";
import { isTraceEnabled } from "../lib/logger.js";
import { withActionTrace, tracedFetch } from "../lib/trace.js";
import { createHmac } from "node:crypto";

const sink = () => ({ debug: jest.fn(), info: jest.fn(), warn: jest.fn(), error: jest.fn() });

describe("redaction", () => {
  test("masks sensitive keys, bearer tokens and JWTs", () => {
    const jwt = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.abcdefghijk";
    const out = redact({ Authorization: "Bearer abc.def", nested: { client_secret: "x", ok: 1 }, msg: `got ${jwt} here` });
    expect(out.Authorization).toBe(REDACTED);
    expect(out.nested).toEqual({ client_secret: REDACTED, ok: 1 });
    expect(out.msg).not.toContain("eyJ");
  });
  test("logger never writes secrets or stack traces", () => {
    const s = sink(); const l = new Logger("t", "info", {}, s);
    l.error("fail", new Error("bad"));
    l.info("x", { token: "secret" });
    expect(s.error.mock.calls[0][0]).not.toContain("stack");
    expect(s.info.mock.calls[0][0]).not.toContain("secret");
  });
  test("trace is independent of level and off by default", () => {
    const s = sink(); const l = new Logger("t", "error", {}, s);
    l.trace("a"); expect(s.info).not.toHaveBeenCalled();
    setTraceEnabled(true); l.trace("b"); expect(s.info).toHaveBeenCalledTimes(1); setTraceEnabled(false);
  });
});

describe("errors", () => {
  test("serverError hides internals, returns a reference", () => {
    const log = { error: jest.fn() };
    const r = serverError(log, "boom", new Error("db password=hunter2"));
    expect(r.statusCode).toBe(500);
    expect(JSON.stringify(r.body)).not.toContain("hunter2");
    expect(r.body.reference).toMatch(/^err_/);
  });
  test("commerceError normalises", () => {
    expect(commerceError(401).statusCode).toBe(502);
    expect(commerceError(429).statusCode).toBe(503);
    expect(jsonError(400, "x").body).toEqual({ error: "x" });
  });
});

describe("token refresh", () => {
  test("caches then refreshes after expiry", async () => {
    let t = 0; const gen = jest.fn(async () => ({ access_token: "t" + gen.mock.calls.length, expires_in: 3600 }));
    const p = createTokenProvider({ generateAccessToken: gen, now: () => t });
    await p.getAccessToken({}); await p.getAccessToken({});
    expect(gen).toHaveBeenCalledTimes(1);
    t = 3_600_000; await p.getAccessToken({});
    expect(gen).toHaveBeenCalledTimes(2);
  });
  test("401 triggers exactly one refresh and retry", async () => {
    const gen = jest.fn(async () => ({ access_token: "n" + gen.mock.calls.length, expires_in: 3600 }));
    const p = createTokenProvider({ generateAccessToken: gen });
    const call = jest.fn(async (tok) => ({ status: tok === "n1" ? 401 : 200 }));
    expect((await withTokenRecovery(p, {}, call)).status).toBe(200);
    expect(call).toHaveBeenCalledTimes(2);
    const always401 = jest.fn(async () => ({ status: 401 }));
    expect((await withTokenRecovery(p, {}, always401)).status).toBe(401);
    expect(always401).toHaveBeenCalledTimes(2);
  });
});

describe("config", () => {
  test("reports names only", () => {
    const r = validateConfig({ A: "x", B: "bad" }, { A: { required: true }, B: { oneOf: ["ok"] }, C: { required: true }, D: { default: 5 } });
    expect(r).toMatchObject({ ok: false, missing: ["C"], invalid: ["B"] });
    expect(JSON.stringify(r)).not.toContain("bad");
    expect(r.values.D).toBe(5);
  });
});

describe("auth", () => {
  test("webhook signature fails closed", () => {
    const sig = createHmac("sha256", "s").update("body").digest("hex");
    expect(verifyWebhookSignature("body", sig, "s")).toBe(true);
    expect(verifyWebhookSignature("body", sig, undefined)).toBe(false);
    expect(verifyWebhookSignature("body", "", "s")).toBe(false);
    expect(verifyWebhookSignature("body", "short", "s")).toBe(false);
  });
  test("origins and bearer", () => {
    expect(isOriginAllowed("https://x.com/", ["https://X.com"])).toBe(true);
    expect(isOriginAllowed("https://evil.com", ["https://x.com"])).toBe(false);
    expect(isOriginAllowed(undefined, ["https://x.com"])).toBe(true);
    expect(extractBearerToken({ __ow_headers: { authorization: "Bearer abc" } })).toBe("abc");
  });
});

describe("trace", () => {
  test("withActionTrace passes result through and logs on throw", async () => {
    const ok = withActionTrace("a", async () => ({ statusCode: 201 }));
    expect((await ok({})).statusCode).toBe(201);
    const bad = withActionTrace("a", async () => { throw new Error("x"); });
    await expect(bad({})).rejects.toThrow("x");
  });
  test("tracedFetch rethrows failures", async () => {
    await expect(tracedFetch("t", "https://x", {}, async () => { throw new Error("net"); })).rejects.toThrow("net");
  });
});

describe("runtime settings contract", () => {
  test("parseOrigins is strict and normalising", () => {
    expect(parseOrigins("https://A.com/shop, https://a.com\nhttps://b.com")).toEqual(["https://a.com", "https://b.com"]);
    for (const bad of ["*", "https://*.x.com", "http://shop.com", "nope"]) expect(() => parseOrigins(bad)).toThrow();
    expect(parseOrigins("http://localhost:3000")).toEqual(["http://localhost:3000"]);
    expect(() => parseOrigins(Array.from({ length: 21 }, (_, i) => `https://s${i}.com`))).toThrow();
  });
  test("validate (strict) and resolve (tolerant)", () => {
    expect(validateOperationalSettings({ logLevel: "debug", traceLogging: true, allowedOrigins: ["https://x.com"] }))
      .toEqual({ logLevel: "debug", traceLogging: true, allowedOrigins: ["https://x.com"] });
    expect(() => validateOperationalSettings({ logLevel: "loud" })).toThrow();
    expect(() => validateOperationalSettings({ allowedOrigins: "*" })).toThrow();
    expect(validateOperationalSettings({ log_level: "warn", allowed_storefront_origins: "https://x.com" }).logLevel).toBe("warn");
  });
  test("applyRuntimeSettings: admin wins, env is fallback, trace switch applied", () => {
    expect(applyRuntimeSettings({ traceLogging: true, logLevel: "debug", allowedOrigins: ["https://x.com"] }))
      .toEqual({ logLevel: "debug", traceLogging: true, allowedOrigins: ["https://x.com"] });
    expect(isTraceEnabled()).toBe(true);
    expect(applyRuntimeSettings({ allowedOrigins: "*" }, { LOG_LEVEL: "warn", TRACE_LOGGING: "on" })).toEqual({ logLevel: "warn", traceLogging: true, allowedOrigins: [] });
    expect(applyRuntimeSettings(null, { LOG_LEVEL: "bogus" })).toEqual({ logLevel: "info", traceLogging: false, allowedOrigins: [] });
    expect(isTraceEnabled()).toBe(false);
  });
  test("loadRuntimeSettings never throws and memoises", async () => {
    clearMemo();
    const read = jest.fn().mockResolvedValue({ logLevel: "debug" });
    await loadRuntimeSettings({}, read); await loadRuntimeSettings({}, read);
    expect(read).toHaveBeenCalledTimes(1);
    clearMemo();
    expect((await loadRuntimeSettings({}, async () => { throw new Error("db down"); })).logLevel).toBe("info");
  });
  test("memo does not cache failures", async () => {
    clearMemo();
    await expect(memo("k", 1000, async () => { throw new Error("x"); })).rejects.toThrow();
    await new Promise((r) => setImmediate(r));
    await expect(memo("k", 1000, async () => 7)).resolves.toBe(7);
  });
});

describe("storefront CORS", () => {
  const req = (origin, extra = {}) => ({ __ow_headers: origin ? { origin } : {}, ...extra });
  const ok = async () => ({ statusCode: 200, headers: { "content-type": "application/json" }, body: {} });
  test("env union admin list; reflects only allowed origin; Vary always", async () => {
    const h = withStorefrontCors(ok, { origins: async () => ["https://admin-added.com"] });
    const a = await h(req("https://admin-added.com", { STOREFRONT_ORIGINS: "https://env.com" }));
    expect(a.statusCode).toBe(200);
    expect(a.headers["access-control-allow-origin"]).toBe("https://admin-added.com");
    expect(a.headers.vary).toBe("Origin");
    expect((await h(req("https://env.com", { STOREFRONT_ORIGINS: "https://env.com" }))).statusCode).toBe(200);
    const bad = await h(req("https://evil.com", { STOREFRONT_ORIGINS: "https://env.com" }));
    expect(bad.statusCode).toBe(403);
    expect(bad.headers["access-control-allow-origin"]).toBeUndefined();
  });
  test("fails closed with no list for browsers, open for server-to-server; preflight 204; failed settings read keeps env", async () => {
    const h = withStorefrontCors(ok, { origins: async () => { throw new Error("db"); } });
    expect((await h(req("https://x.com"))).statusCode).toBe(403);
    expect((await h(req())).statusCode).toBe(200);
    expect((await h(req("https://env.com", { STOREFRONT_ORIGINS: "https://env.com" }))).statusCode).toBe(200);
    expect((await h(req("https://env.com", { STOREFRONT_ORIGINS: "https://env.com", __ow_method: "options" }))).statusCode).toBe(204);
  });
  test("wildcard in env is ignored; admin CORS is *", () => {
    expect(effectiveOrigins({ STOREFRONT_ORIGINS: "*" })).toEqual([]);
    expect(originAllowed(req("https://x.com"), [])).toBe(false);
    expect(adminCorsHeaders()["access-control-allow-origin"]).toBe("*");
  });
});

describe("store scope", () => {
  test("resolves from headers, validates shape, builds level keys", () => {
    const s = resolveStoreScope({ __ow_headers: { "x-store-website": "base", "x-store-code": "main", "x-store-view": "en_us" } }, "org1");
    expect(s.key).toBe("org1/base/main/en_us");
    expect(scopeLevelKeys(s)).toEqual({ default: "org1", website: "org1/base", view: "org1/base/main/en_us" });
    expect(() => resolveStoreScope({ websiteCode: "base", storeCode: "../x", storeViewCode: "v" })).toThrow(/Store scope/);
    expect(() => resolveStoreScope({})).toThrow();
    expect(mergeScopedSettings({ a: 1, b: 1 }, { b: 2 }, null, { c: 3 })).toEqual({ a: 1, b: 2, c: 3 });
  });
});
