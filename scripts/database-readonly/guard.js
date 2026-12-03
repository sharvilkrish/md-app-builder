/**
 * Read-only database guard. Read-only is enforced HERE, in code:
 *  - explicit operation allowlist (anything else throws),
 *  - filters/pipelines scanned for write or code-execution operators,
 *  - hard result limit,
 *  - redaction of sensitive fields in every result.
 * The backend is injected, so no AIO DB API is assumed: verify the installed aio db CLI/library, then write a
 * thin adapter exposing only the methods below.
 *   backend: { listCollections(), count(coll, filter), find(coll, filter, {limit, projection}),
 *              indexes(coll), sample(coll, n) }
 */
export const ALLOWED_OPERATIONS = Object.freeze(["listCollections", "count", "find", "indexes", "schema"]);
export const MAX_LIMIT = 100;
export const DEFAULT_LIMIT = 20;
const FORBIDDEN_OPERATORS = new Set(["$where", "$function", "$accumulator", "$out", "$merge", "$set", "$unset", "$inc", "$push", "$pull", "$rename", "$currentDate"]);
const SENSITIVE_KEY = /authorization|token|secret|password|passwd|api[-_]?key|credential|cookie|signature|private[-_]?key|session|email|phone|mobile|address|ssn/i;
export const REDACTED = "[REDACTED]";
const NAME = /^[A-Za-z0-9_.-]{1,120}$/;

export class ReadOnlyViolation extends Error {
  constructor(msg) { super(msg); this.name = "ReadOnlyViolation"; }
}

export function assertSafeFilter(value, path = "filter", depth = 0) {
  if (depth > 10) throw new ReadOnlyViolation(`${path}: too deeply nested`);
  if (Array.isArray(value)) return value.forEach((v, i) => assertSafeFilter(v, `${path}[${i}]`, depth + 1));
  if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      if (FORBIDDEN_OPERATORS.has(k)) throw new ReadOnlyViolation(`operator ${k} is not allowed (${path})`);
      assertSafeFilter(v, `${path}.${k}`, depth + 1);
    }
  }
}

export function redactDeep(value, depth = 0) {
  if (value === null || typeof value !== "object") return value;
  if (depth > 8) return "[max depth]";
  if (Array.isArray(value)) return value.map((v) => redactDeep(v, depth + 1));
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, SENSITIVE_KEY.test(k) ? REDACTED : redactDeep(v, depth + 1)]));
}

const clampLimit = (n) => Math.min(Math.max(Number.isInteger(n) ? n : DEFAULT_LIMIT, 1), MAX_LIMIT);
const assertName = (c) => { if (typeof c !== "string" || !NAME.test(c)) throw new ReadOnlyViolation("invalid collection name"); };

function inferSchema(docs) {
  const fields = {};
  for (const d of docs) for (const [k, v] of Object.entries(d ?? {})) {
    const t = v === null ? "null" : Array.isArray(v) ? "array" : typeof v;
    (fields[k] ??= new Set()).add(t);
  }
  return Object.fromEntries(Object.entries(fields).map(([k, s]) => [k, [...s].sort()]));
}

export function createReadOnlyDb(backend) {
  return {
    async run(operation, args = {}) {
      if (!ALLOWED_OPERATIONS.includes(operation)) throw new ReadOnlyViolation(`operation "${operation}" is not allowed; read-only operations: ${ALLOWED_OPERATIONS.join(", ")}`);
      if (operation === "listCollections") return { operation, result: await backend.listCollections() };
      assertName(args.collection);
      const filter = args.filter ?? {};
      assertSafeFilter(filter);
      switch (operation) {
        case "count": return { operation, result: await backend.count(args.collection, filter) };
        case "indexes": return { operation, result: await backend.indexes(args.collection) };
        case "find": {
          const limit = clampLimit(args.limit);
          const docs = await backend.find(args.collection, filter, { limit, projection: args.projection });
          return { operation, limit, truncated: docs.length > limit, result: redactDeep(docs.slice(0, limit)) };
        }
        case "schema": {
          const docs = await backend.sample(args.collection, clampLimit(args.sample ?? 20));
          return { operation, sampled: docs.length, result: inferSchema(docs) };
        }
      }
    },
  };
}
