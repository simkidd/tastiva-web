export type Entry = {
  id: string;
  actorEmail: string;
  action: string;
  details: {
    params?: Record<string, unknown>;
    body?: Record<string, unknown>;
  };
  createdAt: string;
};

const words = (v: unknown) =>
  String(v ?? "")
    .replaceAll("_", " ")
    .toLowerCase();

type Say = (
  params: Record<string, unknown>,
  body: Record<string, unknown>,
) => string;

// Keys are the actions the API records, without "/api/v1".
const actions: Record<string, Say> = {
  "PATCH /orders/:number/status": (p, b) =>
    `Marked order ${p.number} as ${words(b.status)}`,
  "POST /orders/:number/refund": (p) => `Marked order ${p.number} as refunded`,
  "POST /orders": () => "Placed an order",
  "POST /products": (_, b) => `Added the product ${b.name}`,
  "PATCH /products/:slug": (p) => `Edited the product ${p.slug}`,
  "PUT /products/:slug/options": (p) =>
    `Changed the sizes and add-ons of ${p.slug}`,
  "POST /products/:slug/restore": (p) => `Restored the product ${p.slug}`,
  "DELETE /products/:slug": (p) => `Archived the product ${p.slug}`,
  "POST /deals": (_, b) => `Added the deal ${b.name}`,
  "PATCH /deals/:slug": (p, b) => `Edited the deal ${b.name ?? p.slug}`,
  "PUT /inventory/:slug": (p, b) => `Set the stock of ${p.slug} to ${b.stock}`,
  "PATCH /categories/:slug": (p) => `Edited the category ${p.slug}`,
  "PATCH /checkout/delivery/:id": (p) => `Edited ${p.id} delivery`,
  "POST /discounts": (_, b) => `Added the discount code ${b.code}`,
  "PATCH /discounts/:code": (p, b) =>
    `Saved the discount code ${p.code} (${b.active ? "on" : "off"})`,
  "PATCH /users/:id/role": (_, b) =>
    `Changed someone’s role to ${words(b.role)}`,
  "PATCH /users/me": () => "Changed their own name",
  "POST /enquiries": () => "Sent an enquiry",
  "PATCH /enquiries/:id": (_, b) =>
    b.handled ? "Marked an enquiry as handled" : "Marked an enquiry as new",
  "PUT /storefront/settings": () => "Edited the business details",
  "POST /storefront/banners": (_, b) => `Added the banner ${b.title}`,
  "PATCH /storefront/banners/:id": (_, b) => `Edited the banner ${b.title}`,
  "DELETE /storefront/banners/:id": () => "Deleted a banner",
  "POST /uploads/sign": () => "Uploaded a photo",
};

const plain = (action: string) => action.replace("/api/v1", "");

/** The action in plain words. Anything new in the API shows as recorded. */
export const describe = (e: Entry) =>
  actions[plain(e.action)]?.(e.details.params ?? {}, e.details.body ?? {}) ??
  plain(e.action);

/** What was sent with the action, as label and value pairs. */
export const facts = (e: Entry): [string, string][] =>
  Object.entries({ ...e.details.params, ...e.details.body }).map(
    ([key, value]) => {
      const label = key.replace(/([A-Z])/g, " $1").toLowerCase();
      return [
        label.charAt(0).toUpperCase() + label.slice(1),
        typeof value === "boolean"
          ? value
            ? "Yes"
            : "No"
          : value === null || value === ""
            ? "Empty"
            : typeof value === "object"
              ? JSON.stringify(value, null, 2)
              : String(value),
      ];
    },
  );
