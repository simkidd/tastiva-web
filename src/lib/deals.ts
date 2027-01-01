import { api, API_URL } from "./api";

export type Deal = {
  slug: string;
  /** DEAL is under "Deals that make sense", PARTY under "Feed the crowd". */
  kind: "DEAL" | "PARTY";
  name: string;
  contents: string;
  price: number;
  badge?: string;
  image?: string;
  position: number;
};
export type AdminDeal = Deal & { active: boolean; archived: boolean };
export type DealInput = Omit<Deal, "slug" | "image"> & {
  badge: string;
  active: boolean;
};

const standard: Deal[] = (
  [
    ["deal-lunch", "Lunch and a sip", 6500, 0],
    ["deal-friday", "Friday box", 7500, 1],
    ["deal-market", "Market basket", 12000, 2],
    ["party-office", "Office lunch", 45000, 0, "Serves 10"],
    ["party-game", "Game night", 30000, 1, "Serves 6"],
    ["party-birthday", "Birthday box", 38000, 2, "Serves 8"],
  ] as const
).map(([slug, name, price, position, badge]) => ({
  slug,
  kind: slug.startsWith("party-") ? "PARTY" : "DEAL",
  name,
  contents: "",
  price,
  badge,
  position,
}));

/** The deals on the homepage, in order. */
export const getDeals = async (): Promise<Deal[]> =>
  API_URL ? (await api<Deal[]>("/deals")).data : standard;

// Without an API, admin changes are DEVELOPMENT SAMPLE DATA kept in this browser.
const KEY = "tastiva-admin-deals";
const read = (): AdminDeal[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "") as AdminDeal[];
  } catch {
    return standard.map((d) => ({ ...d, active: true, archived: false }));
  }
};
const change = (slug: string, values: Partial<AdminDeal>) =>
  localStorage.setItem(
    KEY,
    JSON.stringify(
      read().map((d) => (d.slug === slug ? { ...d, ...values } : d)),
    ),
  );

/** Every deal, archived ones included. */
export const adminDeals = async (): Promise<AdminDeal[]> =>
  API_URL
    ? (await api<AdminDeal[]>("/deals/admin")).data
    : read().sort(
        (a, b) => a.position - b.position || a.name.localeCompare(b.name),
      );

/** Adds a deal when there is no slug. Returns the slug. */
export async function saveDeal(input: DealInput, slug?: string) {
  if (API_URL)
    return (
      await api<Deal>(
        slug ? `/deals/${slug}` : "/deals",
        input,
        slug ? "PATCH" : "POST",
      )
    ).data.slug;
  if (slug) {
    change(slug, input);
    return slug;
  }
  const added = `sample-${Date.now()}`;
  localStorage.setItem(
    KEY,
    JSON.stringify([...read(), { ...input, slug: added, archived: false }]),
  );
  return added;
}

export async function setDealArchived(slug: string, archived: boolean) {
  if (!API_URL) change(slug, { archived });
  else if (archived) await api(`/products/${slug}`, undefined, "DELETE");
  else await api(`/products/${slug}/restore`, {});
}
