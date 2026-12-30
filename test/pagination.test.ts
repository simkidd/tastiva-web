import assert from "node:assert/strict";
import test from "node:test";
import { pageOf } from "../src/lib/page-of.ts";

test("cuts one page and counts them all", () => {
  const rows = Array.from({ length: 21 }, (_, i) => i);
  assert.deepEqual(pageOf(rows, 3, 10), {
    data: [20],
    meta: { page: 3, limit: 10, total: 21, totalPages: 3 },
  });
  assert.equal(pageOf([], 1, 10).meta.totalPages, 1);
});
