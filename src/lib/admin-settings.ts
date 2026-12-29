// Settings adapter. Without an API it keeps DEVELOPMENT SAMPLE DATA in this browser.
import { api, API_URL } from "./api";
export type Row = Record<string, string | number | boolean>;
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
/** `team` leaves customers out of the staff list. */
export const listRows = async (
  k: Kind,
  q = "",
  team = false,
): Promise<Row[]> =>
  API_URL
    ? (
        await api<Row[]>(
          k === "staff"
            ? `/users?limit=100&staff=${team ? 1 : ""}&q=${encodeURIComponent(q)}`
            : paths[k],
        )
      ).data
    : read(k).filter(
        (r) =>
          k !== "staff" ||
          (String(r.email).includes(q) && (!team || r.role !== "CUSTOMER")),
      );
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
export async function addDiscount(row: Row) {
  if (API_URL) {
    await api("/discounts", row);
    return;
  }
  if (read("discounts").some((r) => r.code === row.code))
    throw new Error("That code already exists");
  write("discounts", [...read("discounts"), { ...row, used: 0, active: true }]);
}
