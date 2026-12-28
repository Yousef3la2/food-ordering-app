import assert from "node:assert/strict";
import test from "node:test";
import { tooManyAttempts } from "./attempts.ts";

const fakeDb = (rows = []) => ({
  attempt: {
    create: async ({ data }) => rows.push({ ...data, createdAt: new Date() }),
    deleteMany: async () => {},
    count: async ({ where }) =>
      rows.filter((r) => r.key === where.key && r.createdAt >= where.createdAt.gte).length,
  },
});

test("stops a key after its limit, without touching other keys", async () => {
  const db = fakeDb();
  for (let i = 0; i < 3; i++) assert.equal(await tooManyAttempts(db, "a", 3, 15), false);
  assert.equal(await tooManyAttempts(db, "a", 3, 15), true);
  assert.equal(await tooManyAttempts(db, "b", 3, 15), false);
});

test("attempts older than the window do not count", async () => {
  const old = { key: "a", createdAt: new Date(Date.now() - 16 * 60_000) };
  assert.equal(await tooManyAttempts(fakeDb([old, old, old]), "a", 3, 15), false);
});
