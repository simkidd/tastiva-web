import { api, API_URL } from "./api";

export type Settings = {
  announcement: string;
  phone: string;
  email: string;
  address: string;
  hours: string;
};
export type Banner = {
  id?: string;
  title: string;
  text: string;
  link: string;
  active: boolean;
  position: number;
};
export type Storefront = { settings: Settings; banners: Banner[] };

/** Shown without an API, when the API can't be reached, and for any detail staff leave blank. */
const defaults: Settings = {
  announcement:
    "Fresh produce, hot meals & chilled sips · Same-day Lagos delivery & pickup",
  phone: "+234 800 827 8482",
  email: "hello@tastiva.ng",
  address: "14 Admiralty Way, Lekki Phase 1, Lagos",
  hours: "Mon – Sun · 8:00 AM – 9:00 PM",
};

export async function getStorefront(): Promise<Storefront> {
  if (!API_URL) return { settings: defaults, banners: [] };
  try {
    const { settings: s, banners } = (await api<Storefront>("/storefront"))
      .data;
    return {
      settings: {
        announcement: s.announcement.trim() || defaults.announcement,
        phone: s.phone.trim() || defaults.phone,
        email: s.email.trim() || defaults.email,
        address: s.address.trim() || defaults.address,
        hours: s.hours.trim() || defaults.hours,
      },
      banners,
    };
  } catch {
    return { settings: defaults, banners: [] };
  }
}
