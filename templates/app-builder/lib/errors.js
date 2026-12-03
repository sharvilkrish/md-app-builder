/** Structured JSON errors that never expose internals. */
import { randomUUID } from "node:crypto";
export const JSON_HEADERS = { "Content-Type": "application/json" };

export function jsonError(statusCode, message, extra = {}) {
  return { statusCode, headers: JSON_HEADERS, body: { error: message, ...extra } };
}

/** Logs the real error and returns a generic 500 carrying only a reference id. */
export function serverError(logger, message, error, context = {}) {
  const reference = `err_${randomUUID().slice(0, 12)}`;
  logger.error(message, error instanceof Error
    ? { ...context, reference, errorMessage: error.message, stack: error.stack }
    : { ...context, reference, error });
  return jsonError(500, "Internal server error. Please retry; if it persists, contact support with the reference.", { reference });
}

/** Normalises a downstream Commerce failure to a safe 4xx/5xx without leaking its body. */
export function commerceError(status) {
  if (status === 401 || status === 403) return jsonError(502, "Commerce rejected the request credentials.");
  if (status === 404) return jsonError(502, "Commerce resource not found. If this persists after re-association, check the association cache.");
  if (status === 429) return jsonError(503, "Commerce is rate limiting requests. Retry later.");
  return jsonError(status >= 500 ? 502 : 400, "Commerce request failed.");
}
