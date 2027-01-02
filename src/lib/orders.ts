// Mock order adapter. Replace with API calls; the server must recalculate every amount.
import { totals, type Delivery, type Discount, type Line } from "./pricing";
import type { CheckoutForm } from "./schema";
import { codeState, listRows } from "./admin-settings";
import { api, API_URL } from "./api";
export type Order = {
  number: string;
  createdAt: string;
  customer: CheckoutForm;
  lines: Line[];
  total: number;
  status: number;
  paymentUrl?: string;
  /** The date it is for. The API doesn't keep this yet. */
  day?: string;
};
export const statuses = [
  "Order received",
  "Being packed",
  "On the way",
  "Delivered",
];
export async function getCheckoutConfig(): Promise<{ delivery: Delivery[] }> {
  if (API_URL)
    return (await api<{ delivery: Delivery[] }>("/checkout/config")).data;
  // SAMPLE fees and times, as the admin Delivery page keeps them in this browser.
  const rows = (await listRows("delivery")).data.filter((r) => r.active);
  return { delivery: rows as unknown as Delivery[] };
}
export async function checkDiscount(code: string): Promise<Discount> {
  if (API_URL)
    return (await api<Discount>("/discounts/validate", { code })).data;
  const wanted = code.trim().toUpperCase();
  const row = (await listRows("discounts")).data.find((r) => r.code === wanted);
  if (!row || codeState(row) !== "Active")
    throw new Error("That code isn't valid");
  return {
    code: wanted,
    percent: Number(row.percent),
    minimum: Number(row.minimum),
  };
}
const KEY = "tastiva-orders";
const read = (): Order[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
};
export async function placeOrder(
  customer: CheckoutForm,
  lines: Line[],
  discount?: Discount,
  day?: string,
): Promise<Order> {
  if (!lines.length) throw new Error("Your bag is empty");
  if (API_URL)
    return (
      await api<Order>("/orders", {
        customer,
        lines,
        discountCode: discount?.code,
      })
    ).data;
  const delivery = (await getCheckoutConfig()).delivery.find(
    (d) => d.id === customer.delivery,
  );
  const order: Order = {
    number: `TST-${Date.now().toString(36).toUpperCase()}`,
    createdAt: new Date().toISOString(),
    customer,
    lines,
    total: totals(lines, delivery, discount).total,
    status: 0,
    day,
  };
  localStorage.setItem(KEY, JSON.stringify([order, ...read()].slice(0, 10)));
  return order;
}
export const findOrder = async (number: string): Promise<Order | null> =>
  API_URL
    ? (await api<Order | null>(`/orders/${encodeURIComponent(number.trim())}`))
        .data
    : (read().find((o) => o.number === number.trim().toUpperCase()) ?? null);
export const listOrders = async (email: string): Promise<Order[]> =>
  API_URL
    ? (await api<Order[]>("/account/orders")).data
    : read().filter((o) => o.customer.email === email);
