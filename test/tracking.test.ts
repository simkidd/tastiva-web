import assert from "node:assert/strict";
import test from "node:test";
import { progress } from "../src/lib/tracking.ts";

const order = (delivery: "standard" | "pickup", status: number, state?: string, paid?: boolean) =>
  progress({
    status,
    state,
    paid,
    customer: { delivery, name: "", phone: "", email: "", address: "", city: "", note: "" },
  });

test("a pickup order that is ready says so", () => {
  // The API sends step 1 for READY whatever the delivery option.
  assert.equal(order("pickup", 1, "READY").title, "Ready to collect");
  assert.equal(order("standard", 1, "READY").title, "Being prepared");
  assert.equal(order("pickup", 3, "COMPLETED").title, "Collected");
});

test("a cancelled order has no current step", () => {
  const p = order("standard", -1, "CANCELLED", true);
  assert.ok(p.cancelled && p.finished);
  assert.ok(p.steps.every((s) => !s.done && !s.current));
});

test("only an order known to be unpaid asks for payment", () => {
  assert.ok(order("standard", 0, "PENDING", false).unpaid);
  assert.ok(!order("standard", 0, "CONFIRMED", true).unpaid);
  assert.ok(!order("standard", 0).unpaid);
});
