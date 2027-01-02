import { test } from "node:test";
import assert from "node:assert/strict";
import { choice, closedText, hoursText, inArea, lagosNow, orderDay, orderLine, rulesProblem, standardRules, type ShopRules } from "../src/lib/shop-rules.ts";
const rules = (changes: Partial<ShopRules> = {}): ShopRules => ({ ...structuredClone(standardRules), ...changes });
// 2027-01-02 is a Saturday.
const at = (time: string, date = "2027-01-02") => ({ date, time });
const sundayOff = () => {
  const r = rules();
  r.days[6].open = false;
  return r;
};
test("same-day orders end exactly at the cut-off", () => {
  assert.equal(orderDay(rules(), at("18:59"), "delivery"), "2027-01-02");
  assert.equal(orderDay(rules(), at("19:00"), "delivery"), "2027-01-03");
  assert.equal(orderDay(rules(), at("19:00"), "pickup"), "2027-01-02");
  assert.equal(orderDay(rules(), at("20:30"), "pickup"), "2027-01-03");
});
test("the next day skips closed weekdays, holidays and early closing", () => {
  const r = { ...sundayOff(), closedDays: [{ date: "2027-01-04", reason: "" }] };
  assert.equal(orderDay(r, at("19:30"), "delivery"), "2027-01-05");
  const early = rules({ closedEarly: "2027-01-02" });
  assert.equal(orderDay(early, at("10:00"), "delivery"), "2027-01-03");
  assert.equal(orderDay(early, at("10:00", "2027-01-03"), "delivery"), "2027-01-03");
});
test("a day that closes before the cut-off ends same-day orders sooner", () => {
  const r = rules();
  r.days[5] = { open: true, from: "08:00", to: "15:00" };
  assert.equal(orderDay(r, at("15:00"), "delivery"), "2027-01-03");
  assert.equal(orderLine(r, at("14:00"))[0], "Order before 3:00 PM");
});
test("stopping takes nothing until the shop opens", () => {
  const r: ShopRules = { ...sundayOff(), afterCutOff: "stop" };
  assert.equal(orderDay(r, at("19:30"), "delivery"), null);
  assert.equal(orderDay(r, at("19:30"), "pickup"), "2027-01-02");
  assert.equal(orderLine(r, at("19:30"))[0], "Pickup until 8:30 PM today");
  assert.equal(closedText(r, at("21:30")), "Your bag is saved. Checkout opens Mon 4 Jan at 8:00 AM.");
  assert.equal(orderDay(r, at("00:10", "2027-01-04"), "delivery"), null);
  assert.equal(closedText(r, at("00:10", "2027-01-04")), "Your bag is saved. Checkout opens today at 8:00 AM.");
  assert.equal(orderDay(r, at("08:00", "2027-01-04"), "delivery"), "2027-01-04");
});
test("no open days gives no date", () => {
  const r = rules({ days: standardRules.days.map((d) => ({ ...d, open: false })) });
  assert.equal(orderDay(r, at("10:00"), "delivery"), null);
  assert.equal(orderLine(r, at("10:00"))[0], "Closed for now");
});
test("the words customers read", () => {
  assert.deepEqual(orderLine(rules(), at("19:30")), ["Order now for tomorrow", "Same-day delivery has closed"]);
  assert.equal(choice(rules(), at("07:00"), "pickup").text, "Today, 8:30 AM to 8:30 PM");
  assert.equal(choice(rules(), at("12:00"), "pickup").text, "Today, until 8:30 PM");
  assert.equal(hoursText(rules()), "Mon – Sun · 8:00 AM – 9:00 PM");
  assert.equal(hoursText(sundayOff()), "Mon – Sat · 8:00 AM – 9:00 PM, Sun · Closed");
  assert.deepEqual(lagosNow(Date.UTC(2027, 0, 2, 23, 30)), { date: "2027-01-03", time: "00:30" });
});
test("a saved address finds its area and keeps its exact words", () => {
  const { areas } = standardRules;
  assert.deepEqual(inArea({ street: "14 Admiralty Way", city: "Lekki Phase 1" }, areas), { area: "Lekki", street: "14 Admiralty Way, Lekki Phase 1" });
  assert.deepEqual(inArea({ street: "9 Bode Thomas", city: "surulere " }, areas), { area: "Surulere", street: "9 Bode Thomas" });
  assert.equal(inArea({ street: "1 Ring Road", city: "Ibadan" }, areas).area, "");
});
test("rules that can't work are refused", () => {
  assert.equal(rulesProblem(rules()), undefined);
  assert.match(rulesProblem(rules({ areas: [] }))!, /at least one/);
  assert.match(rulesProblem(rules({ orderBefore: "" }))!, /every time/);
  assert.match(rulesProblem(rules({ pickupTo: "08:00" }))!, /Pickup/);
  assert.match(rulesProblem(rules({ orderBefore: "07:00", afterCutOff: "stop" }))!, /before you open/);
  const r = rules();
  r.days[0] = { open: true, from: "08:00", to: "07:00" };
  assert.match(rulesProblem(r)!, /Monday/);
});
