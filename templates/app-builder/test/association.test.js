import { jest } from "@jest/globals";
import { describeCachedRecord, describeStoredRecord, sameInstance, staleRegions, createAssociationGuard, STATE_REGIONS, FILE_PATH } from "../lib/association.js";

const rec = (baseUrl, env = "paas") => JSON.stringify({ commerce: { baseUrl, env } });

describe("record parsing", () => {
  test("Files record reduced to non-secret fields", () => {
    expect(describeStoredRecord(null)).toEqual({ present: false });
    expect(describeStoredRecord(rec("https://a.example"))).toEqual({ baseUrl: "https://a.example", env: "paas", present: true });
    expect(describeStoredRecord("{nope")).toEqual({ present: true, unreadable: true });
  });
  test("State record unwrapped from {data} or bare", () => {
    expect(describeCachedRecord(JSON.stringify({ data: rec("https://a.example") })).baseUrl).toBe("https://a.example");
    expect(describeCachedRecord(rec("https://b.example")).baseUrl).toBe("https://b.example");
    expect(describeCachedRecord(undefined)).toEqual({ present: false });
  });
  test("only differing cache entries are stale", () => {
    const stored = describeStoredRecord(rec("https://new.example"));
    const regions = [
      { region: "amer", ...describeCachedRecord(rec("https://old.example")) },
      { region: "emea", ...describeCachedRecord(rec("https://new.example")) },
      { region: "apac", present: false },
    ];
    expect(staleRegions(stored, regions).map((r) => r.region)).toEqual(["amer"]);
    expect(sameInstance(stored, regions[1])).toBe(true);
  });
});

function harness({ stored, cache = {}, effective, now }) {
  const deleted = [];
  const files = { read: jest.fn(async (p) => { if (stored === null) { const e = new Error("file does not exist"); e.code = "ERROR_FILE_NOT_EXISTS"; throw e; } return Buffer.from(stored); }), write: jest.fn() };
  const initState = jest.fn(async ({ region }) => ({
    get: async () => (cache[region] ? { value: cache[region] } : undefined),
    delete: async (k) => { deleted.push([region, k]); },
  }));
  const guard = createAssociationGuard({
    getFiles: async () => files, initState,
    getCommerceInstance: async () => { if (effective instanceof Error) throw effective; return effective; },
    logger: { warn: jest.fn() }, now: now || Date.now,
  });
  return { guard, files, deleted, initState };
}

describe("purgeStaleCache", () => {
  test("deletes only stale regions and never writes Files", async () => {
    const h = harness({ stored: rec("https://new.example"), cache: { amer: rec("https://old.example"), emea: rec("https://new.example") }, effective: { baseUrl: "https://old.example", env: "paas" } });
    expect(await h.guard.purgeStaleCache()).toEqual(["amer"]);
    expect(h.deleted).toEqual([["amer", "system.association"]]);
    expect(h.files.write).not.toHaveBeenCalled();
    expect(h.files.read).toHaveBeenCalledWith(FILE_PATH);
    expect(h.initState).toHaveBeenCalledTimes(STATE_REGIONS.length);
  });
  test("a region that cannot be read does not abort the purge", async () => {
    const deleted = [];
    const guard = createAssociationGuard({
      getFiles: async () => ({ read: async () => Buffer.from(rec("https://new.example")) }),
      initState: async ({ region }) => { if (region === "aus") throw new Error("boom"); return { get: async () => ({ value: rec("https://old.example") }), delete: async () => { deleted.push(region); } }; },
      getCommerceInstance: async () => ({}), logger: { warn() {} },
    });
    expect((await guard.purgeStaleCache()).sort()).toEqual(["amer", "apac", "emea"]);
  });
});

describe("ensureFreshAssociation", () => {
  test("purges when library resolves a different instance than Files", async () => {
    const h = harness({ stored: rec("https://new.example"), cache: { amer: rec("https://old.example") }, effective: { baseUrl: "https://old.example", env: "paas" } });
    await h.guard.ensureFreshAssociation();
    expect(h.deleted.length).toBe(1);
  });
  test("does nothing when fresh, and trusts the result for 30s", async () => {
    let t = 1_000_000;
    const h = harness({ stored: rec("https://a.example"), effective: { baseUrl: "https://a.example", env: "paas" }, now: () => t });
    await h.guard.ensureFreshAssociation();
    await h.guard.ensureFreshAssociation();
    expect(h.files.read).toHaveBeenCalledTimes(1);
    t += 31_000;
    await h.guard.ensureFreshAssociation();
    expect(h.files.read).toHaveBeenCalledTimes(2);
    expect(h.deleted).toEqual([]);
  });
  test("never throws when Files read fails", async () => {
    const guard = createAssociationGuard({ getFiles: async () => ({ read: async () => { throw new Error("network"); } }), initState: async () => ({}), getCommerceInstance: async () => ({}), logger: { warn: jest.fn() } });
    await expect(guard.ensureFreshAssociation()).resolves.toBeUndefined();
  });
  test("no stored association and library errors counts as fresh", async () => {
    const h = harness({ stored: null, effective: new Error("not associated") });
    await h.guard.ensureFreshAssociation();
    expect(h.deleted).toEqual([]);
  });
});
