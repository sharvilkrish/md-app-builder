/** Auth helpers. Runtime validates IMS tokens when `require-adobe-auth: true`; do not re-verify JWTs by decoding. */
import { createHmac, timingSafeEqual } from "node:crypto";

export function extractBearerToken(params) {
  const h = params.__ow_headers || {};
  const v = h.authorization || h.Authorization;
  return typeof v === "string" && /^bearer /i.test(v) ? v.slice(7).trim() : null;
}

/** Fails CLOSED: no secret or no signature means invalid. */
export function verifyWebhookSignature(body, signature, secret) {
  if (!secret || !signature) return false;
  const expected = createHmac("sha256", secret).update(typeof body === "string" ? body : JSON.stringify(body)).digest("hex");
  const a = Buffer.from(String(signature)), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Pure origin comparison. For storefront actions use `withStorefrontCors` (cors.js), which also sets the CORS headers. */
export function isOriginAllowed(origin, allowed = []) {
  const norm = (o) => o.trim().replace(/\/+$/, "").toLowerCase();
  const list = allowed.map(norm).filter(Boolean);
  if (!origin) return true; // not a browser
  return list.length > 0 && list.includes(norm(origin)); // "*" is never a wildcard; no list = closed
}

