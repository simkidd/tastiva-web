// Mock order adapter. Replace with API calls; the server must recalculate every amount.
import { totals, type Delivery, type Discount, type Line } from "./pricing";
import type { CheckoutForm } from "./schema";
import { api, API_URL } from "./api";
export type Order = {
  number: string;
  createdAt: string;
  customer: CheckoutForm;
  lines: Line[];
  total: number;
  status: number;
  paymentUrl?: string;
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
  return {
    delivery: [
      // SAMPLE fees and times
      {
        id: "standard",
        label: "Standard delivery",
        fee: 1500,
        freeFrom: 15000,
        eta: "Same day",
      },
      {
        id: "express",
        label: "Express delivery",
        fee: 3000,
        eta: "Fastest option",
      },
      { id: "pickup", label: "Store pickup", fee: 0, eta: "Collect in store" },
    ],
  };
}
export async function checkDiscount(code: string): Promise<Discount> {
  if (API_URL)
    return (await api<Discount>("/discounts/validate", { code })).data;
  if (code.trim().toUpperCase() !== "TASTE10")
    throw new Error("That code isn't valid");
  return { code: "TASTE10", percent: 10, minimum: 5000 };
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
