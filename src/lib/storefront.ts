import { api, API_URL } from "./api";

export type Settings = {
  announcement: string;
  phone: string;
  whatsapp: string;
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
export const standardDetails: Settings = {
  announcement:
    "Fresh produce, hot meals & chilled sips · Same-day Lagos delivery & pickup",
  phone: "+234 800 827 8482",
  whatsapp: "+234 800 827 8482",
  email: "hello@tastiva.ng",
  address: "14 Admiralty Way, Lekki Phase 1, Lagos",
  hours: "Mon – Sun · 8:00 AM – 9:00 PM",
};

/** Opens a chat. A local number such as 0801 234 5678 gets Nigeria's code. */
export const whatsappLink = (number: string) =>
  `https://wa.me/${number.replace(/\D/g, "").replace(/^0/, "234")}`;

export async function getStorefront(): Promise<Storefront> {
  if (!API_URL) return { settings: standardDetails, banners: [] };
  try {
    const { settings: s, banners } = (await api<Storefront>("/storefront"))
      .data;
    return {
      settings: {
        announcement: s.announcement.trim() || standardDetails.announcement,
        phone: s.phone.trim() || standardDetails.phone,
        whatsapp: s.whatsapp.trim() || standardDetails.whatsapp,
        email: s.email.trim() || standardDetails.email,
        address: s.address.trim() || standardDetails.address,
        hours: s.hours.trim() || standardDetails.hours,
      },
      banners,
    };
  } catch {
    return { settings: standardDetails, banners: [] };
  }
}
