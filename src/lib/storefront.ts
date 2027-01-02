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

const KEY = "tastiva-admin-announcement";
/** Without an API, staff can only change the announcement, and only in this browser. */
export const sampleAnnouncement = () =>
  typeof window === "undefined" ? "" : (localStorage.getItem(KEY) ?? "");
/** `current` is every detail the API has now, because it saves them all together. */
export async function saveAnnouncement(text: string, current?: Settings) {
  if (!API_URL) localStorage.setItem(KEY, text);
  else if (current) {
    const { phone, whatsapp, email, address, hours } = current;
    await api(
      "/storefront/settings",
      { announcement: text, phone, whatsapp, email, address, hours },
      "PUT",
    );
  }
}

export async function getStorefront(): Promise<Storefront> {
  if (!API_URL)
    return {
      settings: {
        ...standardDetails,
        announcement: sampleAnnouncement() || standardDetails.announcement,
      },
      banners: [],
    };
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
