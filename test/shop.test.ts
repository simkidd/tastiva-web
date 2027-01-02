import assert from "node:assert/strict";
import test from "node:test";
import type { Product } from "../src/lib/catalog.ts";
import { goesWith, stockShelves } from "../src/lib/shelves.ts";
import { productsUrl } from "../src/components/products-url.ts";

const product = (
  slug: string,
  category: Product["category"],
  price: number,
  extra: Partial<Product> = {},
): Product => ({
  slug,
  name: slug,
  category,
  price,
  description: "",
  available: true,
  sizes: [],
  addOns: [],
  ...extra,
});

test("a product added in the admin gets a shelf", () => {
  const shelves = stockShelves([
    product("egusi", "meals", 5000),
    product("coconut-rice", "meals", 5200),
    product("puff-puff", "bakes", 800),
    product("red-velvet", "bakes", 30000),
    product("yam", "fresh", 4000),
    product("orange-juice", "sips", 2000),
  ]);
  assert.deepEqual(
    shelves.map((s) => [s.id, s.items.map((p) => p.slug)]),
    [
      ["lunch", ["coconut-rice", "egusi"]],
      ["cold", ["orange-juice"]],
      ["bite", ["puff-puff"]],
      ["share", ["red-velvet"]],
      ["kitchen", ["yam"]],
    ],
  );
});

test("empty shelves are left out", () =>
  assert.deepEqual(stockShelves([]), []));

test("suggestions skip what is sold out or already there", () => {
  const all = [
    product("zobo", "sips", 1800),
    product("pineapple-ginger", "sips", 2200, { available: false }),
  ];
  assert.deepEqual(
    goesWith("meals", all, []).map((p) => p.slug),
    ["zobo"],
  );
  assert.deepEqual(goesWith("meals", all, ["zobo"]), []);
});

test("changing a filter goes back to the first page", () => {
  const query = { sort: "price-asc", page: "2" };
  assert.equal(
    productsUrl(query, { category: "treats" }),
    "/products?category=treats&sort=price-asc",
  );
});

test("list addresses leave out what is not set", () => {
  assert.equal(productsUrl({}), "/products");
  assert.equal(productsUrl({ category: "meals" }, { category: undefined }), "/products");
  assert.equal(productsUrl({ sort: "featured" }, { category: "sips" }), "/products?category=sips");
  assert.equal(productsUrl({ sort: "price-asc" }, { page: 2 }), "/products?sort=price-asc&page=2");
});
