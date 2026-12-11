/** Tiny per-container TTL memo (template). Public actions read settings through it so a burst costs one DB read. */
const store = new Map();
export function memo(key, ttlMs, load, now = Date.now) {
  const hit = store.get(key);
  if (hit && hit.expires > now()) return hit.value;
  const value = Promise.resolve().then(load);
  store.set(key, { value, expires: now() + ttlMs });
  value.catch(() => store.delete(key)); // never cache a failure
  return value;
}
export const clearMemo = () => store.clear();
