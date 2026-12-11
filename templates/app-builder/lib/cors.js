/**
 * CORS + allowed storefront origins for web actions (template; pattern shared by the reference apps).
 * - Needs `web-custom-options: true` on the action, else the platform adds its own narrower CORS headers.
 * - PUBLIC actions: `Access-Control-Allow-Origin` is reflected ONLY for an allowed origin, `Vary: Origin` always.
 *   Allowed = deployment input (`STOREFRONT_ORIGINS`, or legacy `ALLOWED_ORIGINS`) UNION the Admin-managed list
 *   (`settings.allowedOrigins`). Exact origins only; `*`, paths and non-http(s) are ignored. Max 20.
 * - ADMIN actions (bearer token, no cookies, Commerce Admin origin varies): `adminCorsHeaders` answers "*".
 * - A failed settings read must not drop the deployment-time origins.
 */
import { parseOrigins } from "./runtime-settings.js";

const ALLOW_HEADERS = "Content-Type, Authorization, x-gw-ims-org-id, x-store-website, x-store-code, x-store-view";
const BASE = { "access-control-allow-methods": "GET, POST, OPTIONS", "access-control-allow-headers": ALLOW_HEADERS };
const originOf = (params) => (params.__ow_headers || {}).origin;

export const envOrigins = (params = {}) => {
  try { return parseOrigins(params.STOREFRONT_ORIGINS ?? params.ALLOWED_ORIGINS ?? process.env.STOREFRONT_ORIGINS ?? process.env.ALLOWED_ORIGINS); }
  catch { return []; } // a typo must never open CORS wider
};
export const effectiveOrigins = (params, stored = []) => [...new Set([...envOrigins(params), ...stored])];

export const adminCorsHeaders = () => ({ ...BASE, "access-control-allow-origin": "*" });

export function corsHeaders(params, allowed = []) {
  const origin = originOf(params);
  const ok = origin && allowed.includes(origin.toLowerCase());
  return { ...BASE, ...(ok ? { "access-control-allow-origin": origin } : {}), vary: "Origin" };
}

/** Fails CLOSED: no list at all refuses a browser (request with Origin); no Origin (server-to-server/Mesh) is accepted. */
export function originAllowed(params, allowed = []) {
  const origin = originOf(params);
  if (!allowed.length) return !origin;
  return Boolean(origin) && allowed.includes(origin.toLowerCase());
}

/**
 * Wraps a public action: answers the preflight and adds CORS headers to every response.
 * `origins(params)` is async and returns the Admin-managed list (e.g. from settings); failures fall back to env only.
 * With `enforce: true` a disallowed browser origin gets 403 before the handler runs.
 */
export function withStorefrontCors(handler, { origins = async () => [], enforce = true } = {}) {
  return async (params = {}) => {
    const stored = await Promise.resolve(origins(params)).catch(() => []);
    const allowed = effectiveOrigins(params, stored);
    const cors = corsHeaders(params, allowed);
    if (params.__ow_method === "options") return { statusCode: 204, headers: cors };
    if (enforce && !originAllowed(params, allowed)) {
      return { statusCode: 403, headers: { ...cors, "content-type": "application/json", "cache-control": "no-store" }, body: { error: "Origin not allowed" } };
    }
    const res = await handler(params);
    return { ...res, headers: { ...cors, ...res?.headers } };
  };
}
