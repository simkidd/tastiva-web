export type Option = { id: string; label: string; priceDelta: number };
export type Line = { key: string; slug: string; name: string; options: string; unitPrice: number; qty: number };
/** The most of one item in an order. The API refuses more. */
export const MAX_QTY = 20;
export const unitPrice = (base: number, size?: Option, addOns: Option[] = []) =>
  base + (size?.priceDelta ?? 0) + addOns.reduce((n, a) => n + a.priceDelta, 0);
export const subtotal = (lines: Line[]) => lines.reduce((n, l) => n + l.unitPrice * l.qty, 0);
export const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;
export type Delivery = { id: "standard" | "express" | "pickup"; label: string; fee: number; freeFrom?: number; eta: string };
export type Discount = { code: string; percent: number; minimum: number };
export function totals(lines: Line[], delivery?: Delivery, discount?: Discount) {
  const sub = subtotal(lines);
  const off = discount && sub >= discount.minimum ? Math.round((sub * discount.percent) / 100) : 0;
  const fee = !delivery || (delivery.freeFrom && sub - off >= delivery.freeFrom) ? 0 : delivery.fee;
  return { sub, off, fee, total: sub - off + fee };
}
