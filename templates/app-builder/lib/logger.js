/** Structured logger with redaction and an independent trace switch (template). */
const SENSITIVE_KEY = /authorization|token|secret|password|passwd|api[-_]?key|credential|cookie|signature|client[-_]?id|org[-_]?id|private[-_]?key|session/i;
const BEARER = /(bearer|basic)\s+[A-Za-z0-9\-._~+/=]+/gi;
const JWT = /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]*/g;
const MAX_STRING = 2000;
export const REDACTED = "[REDACTED]";

export function redact(value, depth = 0) {
  if (value === null || value === undefined) return value;
  if (typeof value === "string") {
    const masked = value.replace(BEARER, `$1 ${REDACTED}`).replace(JWT, REDACTED);
    return masked.length > MAX_STRING ? `${masked.slice(0, MAX_STRING)}...[truncated]` : masked;
  }
  if (typeof value !== "object") return value;
  if (depth > 6) return "[max depth]";
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.slice(0, 50).map((v) => redact(v, depth + 1));
  const out = {};
  for (const [k, v] of Object.entries(value)) out[k] = SENSITIVE_KEY.test(k) ? REDACTED : redact(v, depth + 1);
  return out;
}

let traceEnabled = false;
export const setTraceEnabled = (on) => { traceEnabled = Boolean(on); };
export const isTraceEnabled = () => traceEnabled;

const WEIGHTS = { debug: 10, info: 20, warn: 30, error: 40 };

export class Logger {
  constructor(prefix = "app", level = "info", context = {}, sink = console) {
    this.prefix = prefix; this.level = String(level).toLowerCase(); this.context = context; this.sink = sink;
  }
  #should(l) { return (WEIGHTS[l] ?? 20) >= (WEIGHTS[this.level] ?? 20); }
  #fmt(level, message, data) {
    const body = data ? (typeof data === "object" ? data : { details: data }) : {};
    return JSON.stringify({ timestamp: new Date().toISOString(), level: level.toUpperCase(), logger: this.prefix,
      message, ...redact(this.context), ...redact(body) });
  }
  debug(m, d) { if (this.#should("debug")) this.sink.debug(this.#fmt("debug", m, d)); }
  info(m, d) { if (this.#should("info")) this.sink.info(this.#fmt("info", m, d)); }
  warn(m, d) { if (this.#should("warn")) this.sink.warn(this.#fmt("warn", m, d)); }
  error(m, e) {
    if (!this.#should("error")) return;
    const data = e instanceof Error ? { errorMessage: e.message, name: e.name } : e; // no stack in log payload by default
    this.sink.error(this.#fmt("error", m, data));
  }
  /** Emitted only while trace logging is enabled; independent of LOG_LEVEL. */
  trace(m, d) { if (traceEnabled) this.sink.info(this.#fmt("trace", m, d)); }
  child(ctx) { return new Logger(this.prefix, this.level, { ...this.context, ...ctx }, this.sink); }
}

export const createLogger = (name, level, context) => new Logger(name, level || process.env.LOG_LEVEL || "info", context);
