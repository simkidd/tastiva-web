import { test } from "node:test";
import assert from "node:assert/strict";
import { subtotal, unitPrice } from "../src/lib/pricing.ts";
test("size and add-ons change the unit price", () => {
  assert.equal(unitPrice(2800, { id: "700", label: "700 ml", priceDelta: 700 }, [{ id: "g", label: "Granola", priceDelta: 300 }]), 3800);
});
test("subtotal multiplies quantity", () => {
  assert.equal(subtotal([{ key: "a", slug: "a", name: "A", options: "", unitPrice: 1500, qty: 3 }]), 4500);
});
