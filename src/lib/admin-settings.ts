// Settings adapter. Without an API it keeps DEVELOPMENT SAMPLE DATA in this browser.
import { api, API_URL, type Meta } from "./api";
import { pageOf } from "./page-of";
import { lagosNow } from "./shop-rules";
export type Row = Record<string, string | number | boolean | null>;
export type Kind = "categories" | "delivery" | "discounts" | "staff";
const samples: Record<Kind, Row[]> = {
  categories: ["fresh", "meals", "sips", "bakes", "treats"].map(
    (slug, position) => ({
      slug,
      name: slug[0].toUpperCase() + slug.slice(1),
      position,
      visible: true,
    }),
  ),
  delivery: [
    {
      id: "standard",
      label: "Standard delivery",
      fee: 1500,
      freeFrom: 15000,
      eta: "Same day",
      active: true,
    },
    {
      id: "express",
      label: "Express delivery",
      fee: 3000,
      eta: "Fastest option",
      active: true,
    },
    {
      id: "pickup",
      label: "Store pickup",
      fee: 0,
      eta: "Collect in store",
      active: true,
    },
  ],
  discounts: [
    {
      code: "TASTE10",
      percent: 10,
      minimum: 5000,
      usageLimit: 1000,
      used: 0,
      active: true,
    },
  ],
  staff: [{ id: "sample", email: "preview@tastiva.test", role: "SUPER_ADMIN" }],
};
const paths: Record<Kind, string> = {
  categories: "/categories",
  delivery: "/checkout/delivery",
  discounts: "/discounts",
  staff: "/users",
};
const read = (k: Kind): Row[] => {
  try {
    return JSON.parse(
      localStorage.getItem(`tastiva-admin-${k}`) ?? "",
    ) as Row[];
  } catch {
    return samples[k];
  }
};
const write = (k: Kind, rows: Row[]) =>
  localStorage.setItem(`tastiva-admin-${k}`, JSON.stringify(rows));
export const idOf = (k: Kind, r: Row) =>
  String(r[k === "categories" ? "slug" : k === "discounts" ? "code" : "id"]);
/** Only staff comes in pages, with `meta`. `team` leaves customers out of it. */
export async function listRows(
  k: Kind,
  { q = "", team = false, page = 1, limit = 20 } = {},
): Promise<{ data: Row[]; meta?: Meta }> {
  if (k !== "staff")
    return { data: API_URL ? (await api<Row[]>(paths[k])).data : read(k) };
  if (API_URL)
    return api<Row[]>(
      `/users?page=${page}&limit=${limit}&staff=${team ? 1 : ""}&q=${encodeURIComponent(q)}`,
    );
  const found = read(k).filter(
    (r) => String(r.email).includes(q) && (!team || r.role !== "CUSTOMER"),
  );
  return pageOf(found, page, limit);
}
export async function updateRow(k: Kind, id: string, changes: Row) {
  if (API_URL) {
    await api(
      k === "staff" ? `/users/${id}/role` : `${paths[k]}/${id}`,
      changes,
      "PATCH",
    );
    return;
  }
  write(
    k,
    read(k).map((r) => (idOf(k, r) === id ? { ...r, ...changes } : r)),
  );
}
/** Whether customers can use a discount code today. */
export const codeState = (r: Row) =>
  !r.active
    ? "Off"
    : r.lastDay && String(r.lastDay) < lagosNow().date
      ? "Expired"
      : Number(r.used) >= Number(r.usageLimit)
        ? "Used up"
        : "Active";
export async function addDiscount(row: Row) {
  if (API_URL) {
    await api("/discounts", row);
    return;
  }
  if (read("discounts").some((r) => r.code === row.code))
    throw new Error("That code already exists");
  write("discounts", [...read("discounts"), { ...row, used: 0, active: true }]);
}
