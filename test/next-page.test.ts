import assert from "node:assert/strict";
import test from "node:test";
import {
  accountSignInPage,
  nextAccountPage,
  nextPage,
  signInPage,
} from "../src/lib/next-page.ts";

test("only admin pages on this site are opened after signing in", () => {
  assert.equal(
    nextPage("/admin/orders?order=TST-1"),
    "/admin/orders?order=TST-1",
  );
  for (const bad of [
    null,
    "",
    "/shop",
    "/administrator",
    "/admin/../account",
    "/admin/login?next=/admin/login",
    "//evil.example/admin",
    "/\\evil.example/admin",
    "https://evil.example/admin",
    "javascript:alert(1)//admin",
  ])
    assert.equal(nextPage(bad), "/admin", String(bad));
});

test("customers only return to account pages on this site", () => {
  assert.equal(nextAccountPage("/account/orders"), "/account/orders");
  for (const bad of [
    null,
    "/admin",
    "/accounts",
    "/account/../admin",
    "//evil.example/account",
    "https://evil.example/account",
  ])
    assert.equal(nextAccountPage(bad), "/account", String(bad));
  assert.equal(accountSignInPage("/account"), "/login");
  assert.equal(
    accountSignInPage("/account/orders"),
    "/login?next=%2Faccount%2Forders",
  );
});

test("the sign-in address remembers the page", () => {
  assert.equal(signInPage("/admin"), "/admin/login");
  assert.equal(
    signInPage("/admin/enquiries?enquiry=1&tab=all"),
    "/admin/login?next=%2Fadmin%2Fenquiries%3Fenquiry%3D1%26tab%3Dall",
  );
});
