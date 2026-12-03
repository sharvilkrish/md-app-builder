import { jest } from "@jest/globals";
import { createReadOnlyDb, assertSafeFilter, ReadOnlyViolation, MAX_LIMIT, REDACTED } from "./guard.js";

const backend = () => ({
  listCollections: jest.fn(async () => ["a"]), count: jest.fn(async () => 3),
  find: jest.fn(async () => Array.from({ length: 500 }, (_, i) => ({ id: i, email: "x@y.z", token: "t", name: "n" }))),
  indexes: jest.fn(async () => []), sample: jest.fn(async () => [{ a: 1 }, { a: "s", b: null }]),
  insertOne: jest.fn(), deleteMany: jest.fn(), updateOne: jest.fn(),
});

describe("allowlist", () => {
  test.each(["insertOne", "updateOne", "deleteMany", "drop", "aggregate", "createCollection", "__proto__", ""])("rejects %s", async (op) => {
    const b = backend(); const db = createReadOnlyDb(b);
    await expect(db.run(op, { collection: "c" })).rejects.toThrow(ReadOnlyViolation);
    expect(b.insertOne).not.toHaveBeenCalled(); expect(b.deleteMany).not.toHaveBeenCalled(); expect(b.updateOne).not.toHaveBeenCalled();
  });
  test("allows read operations", async () => {
    const db = createReadOnlyDb(backend());
    expect((await db.run("listCollections")).result).toEqual(["a"]);
    expect((await db.run("count", { collection: "c" })).result).toBe(3);
  });
});
describe("filters", () => {
  test.each([{ $where: "1" }, { a: { $function: {} } }, { x: [{ $out: "y" }] }, { $set: { a: 1 } }])("rejects %j", (f) => {
    expect(() => assertSafeFilter(f)).toThrow(ReadOnlyViolation);
  });
  test("accepts normal filters", () => expect(() => assertSafeFilter({ a: { $gt: 1 }, b: { $in: [1, 2] } })).not.toThrow());
  test("rejects bad collection names", async () => {
    await expect(createReadOnlyDb(backend()).run("find", { collection: "a; drop" })).rejects.toThrow(ReadOnlyViolation);
  });
});
describe("limits and redaction", () => {
  test("caps results and redacts sensitive fields", async () => {
    const r = await createReadOnlyDb(backend()).run("find", { collection: "c", limit: 100000 });
    expect(r.result).toHaveLength(MAX_LIMIT);
    expect(r.result[0].email).toBe(REDACTED); expect(r.result[0].token).toBe(REDACTED); expect(r.result[0].name).toBe("n");
  });
  test("schema infers types", async () => {
    expect((await createReadOnlyDb(backend()).run("schema", { collection: "c" })).result).toEqual({ a: ["number", "string"], b: ["null"] });
  });
});
