// Data adapter: UI imports only from here. Swap the bodies for API calls later.
import type { Option } from "./pricing";
import { api, API_URL, ApiError } from "./api";

export const categories = [
  { slug: "fresh", name: "Fresh", tint: "#DDF0C8" },
  { slug: "meals", name: "Meals", tint: "#FFE7A3" },
  { slug: "sips", name: "Sips", tint: "#EBD3F5" },
  { slug: "bakes", name: "Bakes", tint: "#FFDCC4" },
  { slug: "treats", name: "Treats", tint: "#FFD0E0" },
] as const;

export type Category = (typeof categories)[number]["slug"];

export type Product = {
  slug: string;
  name: string;
  category: Category;
  /** What the customer pays now. */
  price: number;
  /** The usual price, set only while the product is on sale. */
  regularPrice?: number;
  description: string;
  ingredients?: string | null;
  allergens?: string | null;
  available: boolean;
  badge?: string;
  image?: string;
  images?: string[];
  sizes: Option[];
  addOns: Option[];
};

const item = (
  slug: string,
  name: string,
  category: Category,
  price: number,
  description: string,
  extra: Partial<Product> = {}
): Product => ({
  slug,
  name,
  category,
  price,
  description,
  available: true,
  image: `/images/products/${slug}-1.jpg`,
  images: [`/images/products/${slug}-1.jpg`, `/images/products/${slug}-2.jpg`],
  sizes: [],
  addOns: [],
  ...extra,
});

const cups: Option[] = [
  { id: "350", label: "350 ml", priceDelta: -600 },
  { id: "500", label: "500 ml", priceDelta: 0 },
  { id: "700", label: "700 ml", priceDelta: 700 },
];

const cakeSizes: Option[] = [
  { id: "6in", label: "6-inch (Serves 8)", priceDelta: 0 },
  { id: "8in", label: "8-inch (Serves 14)", priceDelta: 8000 },
  { id: "10in", label: "10-inch (Serves 22)", priceDelta: 16000 },
];

const products: Product[] = [
  item("mango", "Mango, 1 kg", "fresh", 2500, "Ripe and ready to eat."),
  item("plantain", "Ripe plantain", "fresh", 3000, "One bunch."),
  item("jollof-chicken", "Jollof and chicken", "meals", 4500, "Smoky jollof, grilled chicken, slaw.", {
    badge: "Lunch hit",
  }),
  item("chicken-salad", "Chicken salad", "meals", 4500, "Greens, tomato, house dressing."),
  item("coconut-rice", "Coconut rice & beef", "meals", 5200, "Creamy coconut rice with peppered grilled beef and sweet plantain.", {
    badge: "Chef pick",
    addOns: [
      { id: "dodo", label: "Extra plantain", priceDelta: 700 },
      { id: "coleslaw", label: "Creamy slaw", priceDelta: 500 },
    ],
  }),
  item("grilled-suya-wrap", "Grilled suya wrap", "meals", 3800, "Spiced beef suya, crisp lettuce, red onion and garlic sauce in a warm tortilla.", {
    addOns: [
      { id: "cheese", label: "Melted cheddar", priceDelta: 600 },
      { id: "extra-suya", label: "Double beef", priceDelta: 1200 },
    ],
  }),
  item("berry-smoothie", "Berry smoothie", "sips", 2800, "Strawberry, blueberry and yoghurt.", {
    badge: "Chilled",
    sizes: cups,
    addOns: [
      { id: "granola", label: "Granola", priceDelta: 300 },
      { id: "banana", label: "Banana", priceDelta: 200 },
    ],
  }),
  item("zobo", "Zobo cooler", "sips", 1800, "Hibiscus, ginger and pineapple.", { sizes: cups }),
  item("pineapple-ginger", "Pineapple ginger", "sips", 2200, "Cold-pressed golden pineapple with a zingy fresh ginger kick.", {
    badge: "Fresh press",
    sizes: cups,
  }),
  item("meat-pie", "Meat pie", "bakes", 1500, "Flaky and filled."),
  item("cupcakes", "Cupcakes, box of 4", "bakes", 6000, "Vanilla and chocolate.", { badge: "To share" }),
  item("birthday-cake", "Birthday cake", "bakes", 24000, "Three-layer vanilla & chocolate sponge with whipped buttercream and sprinkles.", {
    badge: "Celebration",
    sizes: cakeSizes,
    addOns: [
      { id: "inscription", label: "Custom cake message", priceDelta: 1000 },
      { id: "candles", label: "Sparkler candles", priceDelta: 1500 },
      { id: "macarons", label: "Macaron topper", priceDelta: 3500 },
    ],
  }),
  item("brownie", "Fudge brownie", "treats", 1500, "Dense cocoa square."),
  item("parfait", "Berry granola parfait", "treats", 3500, "Creamy yoghurt with crunchy granola, nuts and berries.", {
    badge: "New",
    // SAMPLE details. Check them against the real recipe before selling it.
    ingredients: "Yoghurt, oats, almonds, pumpkin seeds, berries, honey",
    allergens: "Milk, nuts, gluten",
    sizes: [
      { id: "regular", label: "Regular", priceDelta: 0 },
      { id: "large", label: "Large", priceDelta: 1500 },
    ],
    addOns: [
      { id: "granola", label: "Extra granola", priceDelta: 300 },
      { id: "honey", label: "Honey", priceDelta: 300 },
      { id: "mango", label: "Fresh mango", priceDelta: 500 },
    ],
  }),
  item("cookies", "Cookie pair", "treats", 1200, "Two chunky cookies.", { available: false }),
  item("chin-chin-jar", "Crunchy chin-chin jar", "treats", 2500, "Buttery, lightly spiced golden chin-chin in a reusable 500 g jar."),
];

const bundleImages: Record<string, string> = {
  "deal-lunch": "/images/deal-lunch.jpg",
  "deal-friday": "/images/deal-friday.jpg",
  "deal-market": "/images/deal-market.jpg",
  "party-office": "/images/party-office.jpg",
  "party-game": "/images/party-game.jpg",
  "party-birthday": "/images/party-birthday.jpg",
};

export function getCartItemImage(slug: string): string | undefined {
  if (bundleImages[slug]) return bundleImages[slug];
  return products.find((p) => p.slug === slug)?.image;
}

export type SortOption = "featured" | "price-asc" | "price-desc" | "name-asc";
type Filters = { category?: string; q?: string; sort?: string; inStock?: string };

const query = (f: Filters, page: number, limit: number) =>
  new URLSearchParams({
    category: f.category ?? "",
    q: f.q ?? "",
    sort: f.sort ?? "",
    inStock: f.inStock ?? "",
    page: String(page),
    limit: String(limit),
  });

export async function listProductsPage(f: Filters, page = 1, limit = 8) {
  if (API_URL) {
    const r = await api<Product[]>(`/products?${query(f, page, limit)}`);
    return { data: r.data, total: r.data.length, totalPages: r.meta?.totalPages ?? 1 };
  }
  const all = await listProducts(f);
  return {
    data: all.slice((page - 1) * limit, page * limit),
    total: all.length,
    totalPages: Math.max(1, Math.ceil(all.length / limit)),
  };
}

export async function listProducts(f: Filters = {}): Promise<Product[]> {
  if (API_URL) return (await api<Product[]>(`/products?${query(f, 1, 100)}`)).data;
  const q = f.q?.trim().toLowerCase();
  const filtered = products.filter(
    (p) =>
      (!f.category || p.category === f.category) &&
      (!q || `${p.name} ${p.description} ${p.category}`.toLowerCase().includes(q)) &&
      (f.inStock !== "1" || p.available)
  );
  if (f.sort === "price-asc") return [...filtered].sort((a, b) => a.price - b.price);
  if (f.sort === "price-desc") return [...filtered].sort((a, b) => b.price - a.price);
  if (f.sort === "name-asc") return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
  return filtered;
}

export async function getCategoryCounts(): Promise<Record<string, number>> {
  const all = await listProducts();
  const counts: Record<string, number> = { all: all.length };
  for (const c of categories) {
    counts[c.slug] = all.filter((p) => p.category === c.slug).length;
  }
  return counts;
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  if (!API_URL) return products.find((p) => p.slug === slug);
  try {
    return (await api<Product>(`/products/${encodeURIComponent(slug)}`)).data;
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return undefined;
    throw e;
  }
}
