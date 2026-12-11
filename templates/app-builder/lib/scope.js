/**
 * Store scope of a request (template). Storefront callers send the Commerce scope as headers
 * `x-store-website`, `x-store-code`, `x-store-view` (query/body `websiteCode|storeCode|storeViewCode` as fallback).
 * Codes are validated for SHAPE only. A scope is a SELECTOR (which settings/content to read), never an identity:
 * rate limits and abuse controls must key on tenant + resource + hashed client IP. Settings resolve broadest to
 * narrowest: tenant default < website < store view (sparse overrides). Tenant = deployed IMS org (or TENANT_ID).
 */
const CODE = /^[a-z0-9_-]{1,64}$/i;
export const SCOPE_VARY = "Origin, x-store-website, x-store-code, x-store-view";

const header = (params, name) => {
  const h = params.__ow_headers || {};
  return h[name] ?? h[name.toLowerCase()];
};

/** Throws `Error` with `.statusCode = 400` when a code is missing or malformed. */
export function resolveStoreScope(params = {}, tenantId = "default") {
  const websiteCode = header(params, "x-store-website") ?? params.websiteCode;
  const storeCode = header(params, "x-store-code") ?? params.storeCode;
  const storeViewCode = header(params, "x-store-view") ?? params.storeViewCode;
  for (const v of [websiteCode, storeCode, storeViewCode]) {
    if (typeof v !== "string" || !CODE.test(v)) {
      throw Object.assign(new Error("Store scope is required (x-store-website, x-store-code, x-store-view)"), { statusCode: 400 });
    }
  }
  return { tenantId, websiteCode, storeCode, storeViewCode, key: `${tenantId}/${websiteCode}/${storeCode}/${storeViewCode}` };
}

/** Document keys for each config level, broadest first: default, website, view. */
export const scopeLevelKeys = (s) => ({ default: s.tenantId, website: `${s.tenantId}/${s.websiteCode}`, view: s.key });

/** Merge sparse per-level overrides over the defaults: later levels win. */
export const mergeScopedSettings = (defaults, ...levels) => Object.assign({}, defaults, ...levels.filter(Boolean));
