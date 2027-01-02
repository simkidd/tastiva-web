import { test } from "node:test";
import assert from "node:assert/strict";
import { networks, offersProblem, standardOffers, stripLines, tidy, userName, type Offers } from "../src/lib/offers.ts";
const [instagram, x, tiktok, facebook] = networks;
test("a username is found in names, @names and links", () => {
  for (const typed of ["my.shop", "@my.shop", " https://www.instagram.com/my.shop/?hl=en ", "instagram.com/my.shop"])
    assert.equal(userName(instagram, typed), "my.shop");
  assert.equal(userName(tiktok, "https://www.tiktok.com/@shop?lang=en"), "shop");
  assert.equal(userName(x, "https://twitter.com/shop"), "shop");
  assert.equal(userName(x, "  "), "");
});
test("anything else is refused, not guessed", () => {
  assert.equal(userName(instagram, "two words"), null);
  assert.equal(userName(instagram, "https://tiktok.com/@shop"), null);
  assert.equal(userName(instagram, "https://instagram.com/"), null);
  assert.equal(userName(facebook, "https://facebook.com/profile.php?id=12"), null);
  assert.equal(userName(x, "javascript:alert(1)"), null);
});
test("the strip only shows an offer that works", () => {
  const discount = { code: "TASTE10", percent: 10, minimum: 5000 };
  assert.equal(stripLines(standardOffers, discount).at(-1), "10% off with code TASTE10");
  assert.equal(stripLines(standardOffers).length, 6);
  const off: Offers = { ...standardOffers, popup: { ...standardOffers.popup, on: false } };
  assert.equal(stripLines(off, discount).length, 6);
});
test("offers are checked and tidied before saving", () => {
  assert.equal(offersProblem(standardOffers), undefined);
  const social = { ...standardOffers.social, x: "@shop" };
  assert.equal(tidy({ ...standardOffers, social }).social.x, "shop");
  assert.match(offersProblem({ ...standardOffers, social: { ...social, tiktok: "a b" } })!, /TikTok/);
  assert.match(offersProblem({ ...standardOffers, strip: { lines: [], showOffer: true } })!, /one line/);
  assert.match(offersProblem({ ...standardOffers, popup: { ...standardOffers.popup, title: " " } })!, /heading/);
});
