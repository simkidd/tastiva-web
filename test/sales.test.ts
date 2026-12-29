import assert from "node:assert/strict";
import test from "node:test";
import { salesPoints } from "../src/lib/sales.ts";

const rows = [
  { date: "2026-12-01", orders: 2, sales: 5000 },
  { date: "2026-12-07", orders: 1, sales: 3000 },
];
const sum = (r: ReturnType<typeof salesPoints>) =>
  r.points.reduce((n, p) => n + p.sales, 0);

test("sales chart fills in days without sales", () => {
  const r = salesPoints(rows, "2026-12-01", "2026-12-07");
  assert.equal(r.unit, "day");
  assert.deepEqual(
    r.points.map((p) => p.sales),
    [5000, 0, 0, 0, 0, 0, 3000],
  );
});

test("sales chart groups long ranges without losing sales", () => {
  const weeks = salesPoints(rows, "2026-10-01", "2026-12-29");
  assert.equal(weeks.unit, "week");
  assert.equal(weeks.points.length, 13);
  assert.equal(sum(weeks), 8000);
  const months = salesPoints(rows, "2026-01-15", "2026-12-29");
  assert.equal(months.unit, "month");
  assert.equal(months.points.length, 12);
  assert.equal(months.points.at(-1)?.orders, 3);
});
