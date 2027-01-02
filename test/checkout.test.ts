import { test } from "node:test";
import assert from "node:assert/strict";
import { totals, type Delivery } from "../src/lib/pricing.ts";
import { checkoutSchema } from "../src/lib/schema.ts";
const line = { key: "a", slug: "a", name: "A", options: "", unitPrice: 4000, qty: 4 };
const std: Delivery = { id: "standard", label: "Standard", fee: 1500, freeFrom: 15000, eta: "" };
test("free delivery is judged after the discount", () => {
  assert.equal(totals([line], std).fee, 0);
  assert.deepEqual(totals([line], std, { code: "X", percent: 10, minimum: 5000 }), { sub: 16000, off: 1600, fee: 1500, total: 15900 });
});
test("pickup needs no address, delivery does", () => {
  const base = { name: "Ada Obi", phone: "08012345678", email: "a@b.co", address: "", city: "", note: "" };
  assert.ok(checkoutSchema.safeParse({ ...base, delivery: "pickup" }).success);
  assert.ok(!checkoutSchema.safeParse({ ...base, delivery: "standard" }).success);
});
test("a phone number can have spaces, and is sent without them", () => {
  const form = { name: "Ada Obi", email: "a@b.co", address: "", city: "", note: "", delivery: "pickup" };
  for (const phone of ["0801 234 5678", "+234 801-234-5678"])
    assert.match(checkoutSchema.parse({ ...form, phone }).phone, /^(0|\+234)8012345678$/);
  assert.ok(!checkoutSchema.safeParse({ ...form, phone: "0801 234" }).success);
});
