/**
 * Generic merchant settings contract shared by every generated app (taken from the reference apps), and the glue
 * that applies it at runtime. Stored as ONE settings document per tenant by the app's Admin UI (or declared in
 * Business Configuration); camelCase names:
 *   logLevel          error | warn | info | debug   (Admin value wins over env LOG_LEVEL; no redeploy)
 *   traceLogging      boolean                       (Admin value, or env TRACE_LOGGING=on|true|1; logs every outbound call)
 *   allowedOrigins    string[]                      (Admin list, UNIONED with env STOREFRONT_ORIGINS / ALLOWED_ORIGINS)
 * snake_case aliases (log_level, trace_logging, allowed_storefront_origins) are read too, for older apps.
 * Reads are tolerant (never throw, safe defaults); saves are strict (`validateOperationalSettings`, 400 on bad input).
 */
import { setTraceEnabled } from "./logger.js";
import { memo } from "./memo.js";

export const LOG_LEVELS = ["error", "warn", "info", "debug"];
export const MAX_ORIGINS = 20;
const ON = new Set(["on", "true", "1", "yes"]);

/** Normalises input to de-duplicated exact `scheme://host[:port]` origins. Throws on invalid entries (strict). */
export function parseOrigins(input) {
  const raw = Array.isArray(input) ? input : String(input ?? "").split(/[\s,]+/);
  const out = new Set();
  for (const item of raw) {
    const s = String(item).trim();
    if (!s) continue;
    if (s.includes("*")) throw new Error("Wildcard origins are not allowed; list each storefront origin");
    let u;
    try { u = new URL(s); } catch { throw new Error(`Invalid origin: ${s.slice(0, 80)}`); }
    const local = u.hostname === "localhost" || u.hostname === "127.0.0.1";
    if (u.protocol !== "https:" && !(local && u.protocol === "http:")) throw new Error(`Origin must use https: ${s.slice(0, 80)}`);
    out.add(u.origin.toLowerCase());
  }
  if (out.size > MAX_ORIGINS) throw new Error(`At most ${MAX_ORIGINS} origins`);
  return [...out];
}

const pick = (s, camel, snake) => s[camel] ?? s[snake];

/** Strict, for the Admin "save settings" action: throws on invalid values, returns the three normalised fields. */
export function validateOperationalSettings(input = {}) {
  const level = String(pick(input, "logLevel", "log_level") ?? "info").toLowerCase();
  if (!LOG_LEVELS.includes(level)) throw Object.assign(new Error(`logLevel must be one of ${LOG_LEVELS.join(", ")}`), { statusCode: 400 });
  let allowedOrigins;
  try { allowedOrigins = parseOrigins(pick(input, "allowedOrigins", "allowed_storefront_origins")); }
  catch (e) { throw Object.assign(e, { statusCode: 400 }); }
  const t = pick(input, "traceLogging", "trace_logging");
  return { logLevel: level, traceLogging: t === true || ON.has(String(t).toLowerCase()), allowedOrigins };
}

/** Tolerant: never throws. Environment fallbacks apply when the Admin never saved a value. */
export function resolveOperationalSettings(stored, params = {}) {
  const s = stored && typeof stored === "object" ? stored : {};
  const env = (k) => params[k] ?? process.env[k];
  const level = String(pick(s, "logLevel", "log_level") ?? env("LOG_LEVEL") ?? "info").toLowerCase();
  const adminTrace = pick(s, "traceLogging", "trace_logging");
  const traceLogging = adminTrace === true || ON.has(String(adminTrace).toLowerCase()) || ON.has(String(env("TRACE_LOGGING") ?? "").toLowerCase());
  let allowedOrigins = [];
  try { allowedOrigins = parseOrigins(pick(s, "allowedOrigins", "allowed_storefront_origins")); } catch { /* ignore bad stored value */ }
  return { logLevel: LOG_LEVELS.includes(level) ? level : "info", traceLogging, allowedOrigins };
}

/** Resolves and APPLIES the trace switch (side effect). Returns `{ logLevel, traceLogging, allowedOrigins }`. */
export function applyRuntimeSettings(stored, params = {}) {
  const r = resolveOperationalSettings(stored, params);
  setTraceEnabled(r.traceLogging);
  return r;
}

/**
 * Per-action loader for the settings document: `readStored(params)` is the app's own DB read (one small doc).
 * Memoised briefly (public actions) and never throws: logging/CORS must not break a request.
 */
export async function loadRuntimeSettings(params, readStored, { ttlMs = 5000, tenantKey = "default" } = {}) {
  const stored = await memo(`runtime-settings:${tenantKey}`, ttlMs, () => readStored(params)).catch(() => null);
  return applyRuntimeSettings(stored, params);
}
