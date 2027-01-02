import type { Product } from "./catalog";

export type Shelf = {
  id: string;
  /** In the row of links under the header. */
  short: string;
  title: string;
  line: string;
  /** Shown first, in this order. The rest follow. */
  first: string[];
  items: Product[];
};

const shelves: Omit<Shelf, "items">[] = [
  {
    id: "lunch",
    short: "Lunch",
    title: "Lunch right now",
    line: "Hot bowls, a fresh salad and a warm wrap.",
    first: [
      "coconut-rice",
      "jollof-chicken",
      "grilled-suya-wrap",
      "chicken-salad",
    ],
  },
  {
    id: "cold",
    short: "Something cold",
    title: "Something cold",
    line: "Pressed, blended and chilled.",
    first: ["berry-smoothie", "zobo", "pineapple-ginger", "parfait"],
  },
  {
    id: "bite",
    short: "Quick bite",
    title: "Quick bite",
    line: "Small things under ₦2,000.",
    first: ["meat-pie", "brownie", "cookies"],
  },
  {
    id: "share",
    short: "For sharing",
    title: "For sharing",
    line: "Birthdays, offices and full houses.",
    first: ["birthday-cake", "cupcakes", "chin-chin-jar"],
  },
  {
    id: "kitchen",
    short: "For the kitchen",
    title: "Stock the kitchen",
    line: "Fresh produce to take home.",
    first: ["mango", "plantain"],
  },
];

/** Every product has a shelf, so one added in the admin shows without a code change. */
const shelfOf = (p: Product) => {
  if (p.category === "meals") return "lunch";
  if (p.category === "sips" || p.slug === "parfait") return "cold";
  if (p.category === "fresh") return "kitchen";
  return p.price < 2000 ? "bite" : "share";
};

export function stockShelves(products: Product[]): Shelf[] {
  return shelves
    .map((s) => {
      const place = (p: Product) =>
        s.first.includes(p.slug) ? s.first.indexOf(p.slug) : s.first.length;
      return {
        ...s,
        items: products
          .filter((p) => shelfOf(p) === s.id)
          .sort((a, b) => place(a) - place(b)),
      };
    })
    .filter((s) => s.items.length > 0);
}

const pairs: Record<Product["category"], string[]> = {
  meals: ["zobo", "pineapple-ginger"],
  sips: ["meat-pie", "brownie"],
  bakes: ["zobo", "berry-smoothie"],
  treats: ["berry-smoothie", "zobo"],
  fresh: ["plantain", "mango"],
};

/** What goes with a category, leaving out anything sold out or in `skip`. */
export const goesWith = (
  category: Product["category"],
  products: Product[],
  skip: string[],
) =>
  pairs[category].flatMap(
    (slug) =>
      products.find(
        (p) => p.slug === slug && p.available && !skip.includes(slug),
      ) ?? [],
  );
