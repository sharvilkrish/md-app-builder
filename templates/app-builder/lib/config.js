/** Centralised env/config validation. Messages name the variable, never its value. */
export function validateConfig(params, spec) {
  const missing = [], invalid = [], values = {};
  for (const [key, rule] of Object.entries(spec)) {
    const raw = params?.[key] ?? process.env[key];
    if (raw === undefined || raw === "") {
      if (rule.required) missing.push(key); else if ("default" in rule) values[key] = rule.default;
      continue;
    }
    if (rule.oneOf && !rule.oneOf.includes(raw)) { invalid.push(key); continue; }
    if (rule.pattern && !rule.pattern.test(String(raw))) { invalid.push(key); continue; }
    values[key] = raw;
  }
  return { ok: !missing.length && !invalid.length, missing, invalid, values };
}
