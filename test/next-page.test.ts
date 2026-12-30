import assert from "node:assert/strict";
import test from "node:test";
import { nextPage, signInPage } from "../src/lib/next-page.ts";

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

test("the sign-in address remembers the page", () => {
  assert.equal(signInPage("/admin"), "/admin/login");
  assert.equal(
    signInPage("/admin/enquiries?enquiry=1&tab=all"),
    "/admin/login?next=%2Fadmin%2Fenquiries%3Fenquiry%3D1%26tab%3Dall",
  );
});
