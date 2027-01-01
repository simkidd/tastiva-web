// Admin data adapter. Without NEXT_PUBLIC_API_URL it serves DEVELOPMENT SAMPLE DATA kept in this browser.
import { api, API_URL, type Meta } from "./api";
import { signIn } from "./auth";
import { categories, listProducts, type Product } from "./catalog";
import type { Order } from "./orders";
import { pageOf } from "./page-of";
const all = [
  "orders",
  "products",
  "deals",
  "categories",
  "inventory",
  "delivery",
  "discounts",
  "staff",
  "reports",
  "customers",
  "enquiries",
  "storefront",
];
export const roles = {
  SUPER_ADMIN: [...all, "audit"],
  BUSINESS_ADMIN: all,
  STORE_MANAGER: [
    "orders",
    "products",
    "deals",
    "categories",
    "inventory",
    "reports",
    "enquiries",
  ],
  ORDER_MANAGER: ["orders"],
  INVENTORY_MANAGER: ["inventory"],
  CUSTOMER_SUPPORT: ["customers", "enquiries"],
} as Record<string, string[]>;
export type AdminOrder = Order & {
  state: string;
  paid?: boolean;
  subtotal?: number;
  discount?: number;
  fee?: number;
  /** Paid, then cancelled, and the money is not sent back yet. */
  refundDue?: boolean;
  refundedAt?: string | null;
};
export type AdminProduct = Product & {
  stock?: number;
  archived?: boolean;
  /** Its category is hidden, so the shop does not show it. */
  hidden?: boolean;
};
export const nextStates: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY", "CANCELLED"],
  READY: ["OUT_FOR_DELIVERY", "COMPLETED", "CANCELLED"],
  OUT_FOR_DELIVERY: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};
const get = <T>(k: string, d: T): T => {
  try {
    return JSON.parse(localStorage.getItem(k) ?? "") as T;
  } catch {
    return d;
  }
};
const put = (k: string, v: unknown) =>
  localStorage.setItem(k, JSON.stringify(v));
const marker = (on: boolean) => {
  document.cookie = `tastiva_admin=${on ? 1 : ""}; path=/; SameSite=Lax; max-age=${on ? 86400 : 0}`;
};
export async function adminLogin(email: string, password: string) {
  await signIn({ email, password });
  const role = API_URL
    ? (await api<{ role: string }>("/auth/me")).data.role
    : "SUPER_ADMIN";
  if (!roles[role]) {
    if (API_URL) await api("/auth/logout", {});
    throw new Error("This account has no admin access");
  }
  marker(true);
}
export const adminMe = async () =>
  API_URL
    ? (await api<{ name: string; email: string; role: string }>("/auth/me"))
        .data
    : { name: "Preview", email: "preview@tastiva.test", role: "SUPER_ADMIN" };
export async function adminLogout() {
  marker(false);
  if (API_URL) await api("/auth/logout", {});
}
const sample: AdminOrder[] = [
  ["TST-SAMPLE01", "Sample Customer A", "PENDING", 9800],
  ["TST-SAMPLE02", "Sample Customer B", "PREPARING", 5300],
  ["TST-SAMPLE03", "Sample Customer C", "COMPLETED", 16000],
  ["TST-SAMPLE04", "Sample Customer D", "CANCELLED", 7200],
].map(([number, name, state, total]) => ({
  number: String(number),
  createdAt: new Date().toISOString(),
  state: String(state),
  status: 0,
  total: Number(total),
  paid: state === "CANCELLED" || undefined,
  customer: {
    name: String(name),
    phone: "08000000000",
    email: "sample@example.com",
    delivery: "pickup",
    address: "",
    city: "",
    note: "",
  },
  lines: [
    {
      key: "a",
      slug: "jollof-chicken",
      name: "Jollof and chicken",
      options: "",
      unitPrice: Number(total),
      qty: 1,
    },
  ],
}));
/** The latest 100 orders. Use `orderPage` for a list that people page through. */
export async function adminOrders(): Promise<AdminOrder[]> {
  if (API_URL) return (await api<AdminOrder[]>("/admin/orders")).data;
  const states = get<Record<string, string>>("tastiva-admin-states", {});
  const refunds = get<Record<string, string>>("tastiva-admin-refunds", {});
  return [
    ...get<Order[]>("tastiva-orders", []).map((o) => ({
      ...o,
      state: "PENDING",
    })),
    ...sample,
  ].map((o: AdminOrder) => {
    const state = states[o.number] ?? o.state;
    const refundedAt = refunds[o.number] ?? null;
    return {
      ...o,
      state,
      refundedAt,
      refundDue: !!o.paid && state === "CANCELLED" && !refundedAt,
    };
  });
}

export type OrderFilter = {
  q?: string;
  states?: string[];
  refundDue?: boolean;
  /** Orders this customer placed while signed in. */
  customer?: { id: string; email: string };
};
const sampleOrders = async ({ q, states, refundDue, customer }: OrderFilter) =>
  (await adminOrders()).filter(
    (o) =>
      `${o.number} ${o.customer.name} ${o.customer.phone}`
        .toLowerCase()
        .includes((q ?? "").toLowerCase()) &&
      (!states || states.includes(o.state)) &&
      (!refundDue || o.refundDue) &&
      (!customer || o.customer.email === customer.email),
  );
export async function orderPage(
  filter: OrderFilter,
  page: number,
  limit: number,
): Promise<{ data: AdminOrder[]; meta?: Meta }> {
  if (!API_URL) return pageOf(await sampleOrders(filter), page, limit);
  const query = new URLSearchParams({ page: `${page}`, limit: `${limit}` });
  if (filter.q) query.set("q", filter.q);
  if (filter.states) query.set("status", filter.states.join());
  if (filter.refundDue) query.set("refund", "due");
  if (filter.customer) query.set("customerId", filter.customer.id);
  return api<AdminOrder[]>(`/admin/orders?${query}`);
}
export type OrderCounts = {
  total: number;
  statuses: Record<string, number | undefined>;
  refundsDue: number;
};
export async function orderCounts(q: string): Promise<OrderCounts> {
  if (API_URL)
    return (
      await api<OrderCounts>(`/admin/orders/counts?q=${encodeURIComponent(q)}`)
    ).data;
  const found = await sampleOrders({ q });
  const statuses: Record<string, number> = {};
  for (const o of found) statuses[o.state] = (statuses[o.state] ?? 0) + 1;
  return {
    total: found.length,
    statuses,
    refundsDue: found.filter((o) => o.refundDue).length,
  };
}
export async function adminOrder(number: string): Promise<AdminOrder> {
  if (API_URL)
    return (
      await api<AdminOrder>(`/admin/orders/${encodeURIComponent(number)}`)
    ).data;
  const found = (await adminOrders()).find((o) => o.number === number);
  if (!found) throw new Error("Order not found");
  return found;
}
/** Records a refund that was already sent in Paystack. It moves no money. */
export async function markRefunded(number: string) {
  if (API_URL) {
    await api(`/orders/${encodeURIComponent(number)}/refund`, {});
    return;
  }
  put("tastiva-admin-refunds", {
    ...get<object>("tastiva-admin-refunds", {}),
    [number]: new Date().toISOString(),
  });
}
export async function setOrderState(number: string, status: string) {
  if (API_URL) {
    await api(`/orders/${number}/status`, { status }, "PATCH");
    return;
  }
  put("tastiva-admin-states", {
    ...get<object>("tastiva-admin-states", {}),
    [number]: status,
  });
}
/** Every product, archived ones included. */
export async function adminProducts(): Promise<AdminProduct[]> {
  if (API_URL) return (await api<AdminProduct[]>("/admin/products")).data;
  const edits = get<Record<string, AdminProduct | null>>(
    "tastiva-admin-products",
    {},
  );
  const base = await listProducts();
  const added = Object.values(edits).filter(
    (p): p is AdminProduct => !!p && !base.some((b) => b.slug === p.slug),
  );
  return [...added, ...base].map((p) => ({
    ...p,
    ...edits[p.slug],
    // Archiving used to be stored as null.
    ...(edits[p.slug] === null && { archived: true }),
  }));
}
const activeProducts = async () =>
  (await adminProducts()).filter((p) => !p.archived);
const edit = (slug: string, v: AdminProduct) =>
  put("tastiva-admin-products", {
    ...get<object>("tastiva-admin-products", {}),
    [slug]: v,
  });
export type ProductInput = {
  name: string;
  sku: string;
  category: Product["category"];
  price: number;
  /** null when the product is not on sale. */
  promoPrice: number | null;
  description: string;
  badge: string;
  ingredients: string;
  allergens: string;
  available: boolean;
};
/** What the API would answer for these details. */
const sampleOf = ({ promoPrice, ...d }: Omit<ProductInput, "sku">) => ({
  ...d,
  price: promoPrice ?? d.price,
  regularPrice: promoPrice === null ? undefined : d.price,
});
export async function saveProduct(
  input: ProductInput,
  existing?: AdminProduct,
): Promise<AdminProduct> {
  const { sku, ...rest } = input;
  if (existing) {
    if (API_URL)
      return (
        await api<AdminProduct>(
          `/products/${existing.slug}`,
          sku ? input : rest,
          "PATCH",
        )
      ).data;
    const next = { ...existing, ...sampleOf(rest) };
    edit(existing.slug, next);
    return next;
  }
  const slug = input.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  if (API_URL)
    return (await api<AdminProduct>("/products", { ...input, slug })).data;
  if ((await adminProducts()).some((p) => p.slug === slug))
    throw new Error("A product with that name exists");
  const added = { ...sampleOf(rest), slug, sizes: [], addOns: [] };
  edit(slug, added);
  return added;
}
const setArchived = async (slug: string, archived: boolean) => {
  const p = (await adminProducts()).find((x) => x.slug === slug);
  if (p) edit(slug, { ...p, archived });
};
export async function archiveProduct(slug: string) {
  if (API_URL) await api(`/products/${slug}`, undefined, "DELETE");
  else await setArchived(slug, true);
}
export async function restoreProduct(slug: string) {
  if (API_URL) await api(`/products/${slug}/restore`, {});
  else await setArchived(slug, false);
}
export const categoryName = (slug: string) =>
  slug === "bundles"
    ? "Deals"
    : (categories.find((c) => c.slug === slug)?.name ?? slug);
/** `stock` is null when the product is not counted. */
export type StockItem = {
  slug: string;
  name: string;
  category: string;
  image?: string;
  available: boolean;
  stock: number | null;
};
export const inventory = async (): Promise<StockItem[]> =>
  API_URL
    ? (await api<StockItem[]>("/inventory")).data
    : (await activeProducts()).map((p) => ({ ...p, stock: p.stock ?? null }));
export async function setStock(slug: string, stock: number, reason: string) {
  if (API_URL) {
    await api(
      `/inventory/${encodeURIComponent(slug)}`,
      { stock, reason },
      "PUT",
    );
    return;
  }
  const p = (await adminProducts()).find((x) => x.slug === slug);
  if (p) edit(slug, { ...p, stock });
}
export const lowStock = async () =>
  API_URL
    ? (
        await api<{ slug: string; name: string; stock: number }[]>(
          "/inventory/low",
        )
      ).data
    : (await activeProducts()).filter(
        (p) => p.stock !== undefined && p.stock <= 5,
      );
export type OptionRow = {
  kind: "SIZE" | "ADDON";
  code: string;
  label: string;
  priceDelta: number;
};
export async function saveOptions(
  p: AdminProduct,
  options: OptionRow[],
): Promise<AdminProduct> {
  if (API_URL)
    return (
      await api<AdminProduct>(`/products/${p.slug}/options`, { options }, "PUT")
    ).data;
  const pick = (kind: string) =>
    options
      .filter((o) => o.kind === kind)
      .map((o) => ({ id: o.code, label: o.label, priceDelta: o.priceDelta }));
  const next = { ...p, sizes: pick("SIZE"), addOns: pick("ADDON") };
  edit(p.slug, next);
  return next;
}
export async function uploadImage(
  p: { slug: string },
  file: File,
): Promise<string> {
  if (!API_URL) throw new Error("Connect the API to upload images");
  if (file.size > 5 * 1024 * 1024)
    throw new Error("Choose an image under 5 MB");
  const { data } = await api<{ url: string; fields: Record<string, string> }>(
    "/uploads/sign",
    {},
  );
  const form = new FormData();
  Object.entries(data.fields).forEach(([k, v]) => form.append(k, v));
  form.append("file", file);
  const res = await fetch(data.url, { method: "POST", body: form });
  if (!res.ok) throw new Error("The upload failed");
  const image = ((await res.json()) as { secure_url: string }).secure_url;
  await api(`/products/${p.slug}`, { image }, "PATCH");
  return image;
}
// Lagos is UTC+1 all year, and the API groups sales by Lagos day.
const dayInLagos = (ms: number) =>
  new Date(ms + 3_600_000).toISOString().slice(0, 10);
/** A date some days ago. */
export const lagosDay = (back: number) =>
  dayInLagos(Date.now() - back * 86_400_000);
export type SalesDay = { date: string; orders: number; sales: number };
export async function salesReport(
  from: string,
  to: string,
): Promise<SalesDay[]> {
  if (API_URL)
    return (await api<SalesDay[]>(`/reports/sales?from=${from}&to=${to}`)).data;
  const placedOn = (o: AdminOrder) => dayInLagos(Date.parse(o.createdAt));
  const done = (await adminOrders()).filter(
    (o) => o.state === "COMPLETED" && placedOn(o) >= from && placedOn(o) <= to,
  );
  return [...new Set(done.map(placedOn))].sort().map((date) => {
    const day = done.filter((o) => placedOn(o) === date);
    return {
      date,
      orders: day.length,
      sales: day.reduce((n, o) => n + o.total, 0),
    };
  });
}
export type Customer = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  orders: number;
};
export const customers = async (
  q: string,
  page: number,
  limit: number,
): Promise<{ data: Customer[]; meta?: Meta }> =>
  API_URL
    ? api<Customer[]>(
        `/customers?q=${encodeURIComponent(q)}&page=${page}&limit=${limit}`,
      )
    : pageOf(
        [
          {
            id: "sample",
            name: "Sample Customer",
            email: "sample@example.com",
            createdAt: new Date().toISOString(),
            orders: 3,
          },
        ].filter((c) =>
          `${c.name} ${c.email}`.toLowerCase().includes(q.toLowerCase()),
        ),
        page,
        limit,
      );
