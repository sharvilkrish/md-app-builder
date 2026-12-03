/**
 * IMS token reuse + 401 recovery (template). Verify the installed @adobe/aio-sdk auth API first.
 * Tokens are cached until shortly before expiry. Never log or return the token.
 */
export function createTokenProvider({ generateAccessToken, now = Date.now, skewMs = 120_000, minTtlMs = 30_000 }) {
  let token = null;
  const getAccessToken = async (params, { force = false } = {}) => {
    if (!force && token && now() < token.expiresAt) return token.value;
    const res = await generateAccessToken(params);
    const n = Number(res.expires_in);
    const ttl = n > 0 ? (n > 100000 ? n : n * 1000) : 20 * 60_000;
    token = { value: res.access_token, expiresAt: now() + Math.max(ttl - skewMs, minTtlMs) };
    return token.value;
  };
  return { getAccessToken, invalidate: () => { token = null; } };
}

/** Runs `call(token)`; on 401 refreshes once and retries once. */
export async function withTokenRecovery(provider, params, call) {
  const first = await call(await provider.getAccessToken(params));
  if (first?.status !== 401) return first;
  provider.invalidate();
  return call(await provider.getAccessToken(params, { force: true }));
}
