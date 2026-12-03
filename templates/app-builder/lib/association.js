/**
 * Association cache recovery (template — inspect installed @adobe/aio-commerce-lib-config /
 * aio-commerce-lib-app versions before adapting; do not copy blindly).
 *
 * The library keeps `system.association` in Adobe I/O Files (`system/system.association.json`, source of
 * truth) and in a per-region Adobe I/O State cache (one-year TTL) that is never invalidated on
 * re-association. Symptom: every Commerce call returns 404. This module purges stale State entries.
 * Files is NEVER modified. Regions below are the ones seen so far; verify against the environment.
 */
export const FILE_PATH = "system/system.association.json";
export const STATE_KEY = "system.association";
export const STATE_REGIONS = ["amer", "emea", "apac", "aus"];
export const FRESH_FOR_MS = 30_000;
const MISSING_FILE = /does not exist|not found/i;

const messageOf = (e) => (e instanceof Error ? e.message : String(e));
const isMissingFile = (e) => e?.code === "ERROR_FILE_NOT_EXISTS" || MISSING_FILE.test(messageOf(e));
const fromRecord = (p) => ({ baseUrl: p?.commerce?.baseUrl ?? null, env: p?.commerce?.env ?? null, present: true });

/** Files record reduced to non-secret fields. */
export function describeStoredRecord(raw) {
  if (raw === null || raw === undefined) return { present: false };
  try { return fromRecord(JSON.parse(raw)); } catch { return { present: true, unreadable: true }; }
}

/** State record is `{"data": "<json>"}`; a bare record is tolerated. */
export function describeCachedRecord(raw) {
  if (raw === null || raw === undefined) return { present: false };
  try {
    const outer = JSON.parse(raw);
    return fromRecord(typeof outer?.data === "string" ? JSON.parse(outer.data) : outer);
  } catch { return { present: true, unreadable: true }; }
}

export const sameInstance = (stored, other) =>
  stored.present === other.present && stored.baseUrl === other.baseUrl && stored.env === other.env;

/** Cache entries (any region) that disagree with the stored association. */
export const staleRegions = (stored, regions) => regions.filter((r) => r.present && !sameInstance(stored, r));

/**
 * @param {object} deps
 * @param {() => Promise<{read:(p:string)=>Promise<Buffer|string>}>} deps.getFiles   aio-lib-files client
 * @param {(opts:{region:string})=>Promise<{get:Function,delete:Function}>} deps.initState  aio-lib-state init
 * @param {() => Promise<{baseUrl:string, env:string}>} deps.getCommerceInstance  library resolver
 * @param {{warn:Function}} [deps.logger]
 * @param {() => number} [deps.now]
 */
export function createAssociationGuard({ getFiles, initState, getCommerceInstance, logger = console, now = Date.now }) {
  let checkedAt = 0;

  async function readStoredRaw() {
    try {
      const files = await getFiles();
      return (await files.read(FILE_PATH)).toString("utf8");
    } catch (e) {
      if (isMissingFile(e)) return null;
      throw e;
    }
  }

  async function readRegion(region) {
    try {
      const state = await initState({ region });
      const entry = await state.get(STATE_KEY);
      return { region, state, ...describeCachedRecord(entry?.value) };
    } catch (e) {
      return { region, error: messageOf(e), present: false };
    }
  }

  async function readEffective() {
    try {
      const i = await getCommerceInstance();
      return { baseUrl: i.baseUrl, env: i.env };
    } catch (e) {
      return { error: messageOf(e) };
    }
  }

  /** Deletes cache entries that differ from Files. Returns cleared regions. Never writes Files. */
  async function purgeStaleCache() {
    const stored = describeStoredRecord(await readStoredRaw());
    const regions = await Promise.all(STATE_REGIONS.map(readRegion));
    const stale = staleRegions(stored, regions);
    await Promise.all(stale.map((r) => r.state.delete(STATE_KEY)));
    if (stale.length > 0) {
      logger.warn?.(`Cleared a stale Commerce association cache ${JSON.stringify({
        regions: stale.map((r) => r.region), staleBaseUrls: stale.map((r) => r.baseUrl), storedBaseUrl: stored.baseUrl })}`);
    }
    return stale.map((r) => r.region);
  }

  /** Purges the stale cache when the library resolves something other than Files holds. Never throws. */
  async function ensureFreshAssociation({ force = false } = {}) {
    if (!force && now() - checkedAt < FRESH_FOR_MS) return;
    try {
      const stored = describeStoredRecord(await readStoredRaw());
      const effective = await readEffective();
      const fresh = stored.present
        ? effective.baseUrl === stored.baseUrl && effective.env === stored.env
        : Boolean(effective.error);
      if (!fresh) await purgeStaleCache();
      checkedAt = now();
    } catch (e) {
      logger.warn?.(`Could not verify the Commerce association cache: ${messageOf(e)}`);
    }
  }

  return { purgeStaleCache, ensureFreshAssociation, readStoredRaw, readRegion, readEffective, reset: () => { checkedAt = 0; } };
}
