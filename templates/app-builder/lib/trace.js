/** Outbound-call and per-action tracing (template). Depends on ./logger.js. */
import { createLogger, redact, isTraceEnabled } from "./logger.js";
const logger = createLogger("trace");

const safeParse = (raw) => {
  if (typeof raw !== "string") return raw;
  try { return JSON.parse(raw); } catch { return raw.length > 2000 ? `${raw.slice(0, 2000)}...[truncated]` : raw; }
};

/** fetch wrapper: logs request/response when trace is on; always logs failures. Use https:// only. */
export async function tracedFetch(target, url, init = {}, fetchImpl = fetch) {
  const started = Date.now();
  const trace = isTraceEnabled();
  if (trace) logger.trace("Outbound request", { target, method: init.method || "GET", endpoint: url, headers: init.headers, payload: safeParse(init.body) });
  try {
    const res = await fetchImpl(url, init);
    if (trace) {
      let body; try { body = safeParse(await res.clone().text()); } catch { body = undefined; }
      logger.trace("Outbound response", { target, endpoint: url, status: res.status, durationMs: Date.now() - started, response: body });
    }
    return res;
  } catch (e) {
    logger.error("Outbound request failed", { target, endpoint: url, durationMs: Date.now() - started, errorMessage: e?.message });
    throw e;
  }
}

/** Wraps an action main(): one summary line (status, duration); detailed redacted params/response when tracing. */
export function withActionTrace(name, handler, { loadFlag } = {}) {
  return async (params = {}) => {
    const started = Date.now();
    const correlationId = String(params.__ow_headers?.["x-request-id"] || params.__ow_headers?.["x-ow-activation-id"] || `req_${started}`);
    if (loadFlag) await loadFlag(params).catch(() => {});
    if (isTraceEnabled()) logger.trace("Action invoked", { action: name, correlationId, params: redact(params) });
    try {
      const result = await handler(params);
      const status = result?.statusCode ?? 200;
      const entry = { action: name, correlationId, status, durationMs: Date.now() - started };
      (status >= 500 ? logger.error : status >= 400 ? logger.warn : logger.info).call(logger, "Action completed", entry);
      return result;
    } catch (e) {
      logger.error("Action threw", { action: name, correlationId, status: 500, durationMs: Date.now() - started, errorMessage: e?.message });
      throw e;
    }
  };
}
