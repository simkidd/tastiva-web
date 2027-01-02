// The popup, the scrolling strip and the social links. Storage is in hooks/useOffers.
import type { Discount } from "./pricing";

export const networks = [
  { id: "instagram", name: "Instagram", url: "instagram.com/", hosts: ["instagram.com"] },
  { id: "x", name: "X", url: "x.com/", hosts: ["x.com", "twitter.com"] },
  { id: "tiktok", name: "TikTok", url: "tiktok.com/@", hosts: ["tiktok.com"] },
  { id: "facebook", name: "Facebook", url: "facebook.com/", hosts: ["facebook.com", "fb.com"] },
] as const;
export type Network = (typeof networks)[number];

export type Offers = {
  popup: {
    on: boolean;
    /** A code from the Discounts page. */
    code: string;
    label: string;
    title: string;
    text: string;
  };
  strip: {
    lines: string[];
    /** Adds the popup's offer while its code works. */
    showOffer: boolean;
  };
  /** Usernames. An empty one hides its icon. */
  social: Record<Network["id"], string>;
};

/** Used until staff save their own. */
export const standardOffers: Offers = {
  popup: {
    on: true,
    code: "TASTE10",
    label: "Welcome treat",
    title: "10% off your bag",
    text: "On fresh produce, hot meals, chilled sips, bakes & treats.",
  },
  strip: {
    lines: [
      "Fresh produce",
      "Smoky jollof",
      "Chilled sips",
      "Warm bakes",
      "Sweet treats",
      "Same-day Lagos delivery",
    ],
    showOffer: true,
  },
  social: { instagram: "", x: "", tiktok: "", facebook: "" },
};

/** What the strip says. `discount` is missing when the popup's code doesn't work. */
export const stripLines = ({ strip, popup }: Offers, discount?: Discount) => [
  ...strip.lines,
  ...(strip.showOffer && popup.on && discount
    ? [`${discount.percent}% off with code ${discount.code}`]
    : []),
];

/** The username in "name", "@name" or a pasted link. Empty stays empty, and null means it can't be one. */
export function userName({ hosts }: Network, typed: string): string | null {
  let text = typed
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^(www|m)\./i, "")
    .replace(/[?#].*$/, "")
    .replace(/\/$/, "");
  if (!text) return typed.trim() ? null : "";
  const host = hosts.find((h) => `${text}/`.toLowerCase().startsWith(`${h}/`));
  if (host) text = text.slice(host.length + 1);
  text = text.replace(/^@/, "");
  // A Facebook link with a number instead of a name has no username in it.
  return /^[\w.-]{1,50}$/.test(text) && text !== "profile.php" ? text : null;
}

/** Usernames tidied up, ready to save. */
export const tidy = (o: Offers): Offers => ({
  popup: {
    ...o.popup,
    label: o.popup.label.trim(),
    title: o.popup.title.trim(),
    text: o.popup.text.trim(),
  },
  strip: o.strip,
  social: Object.fromEntries(
    networks.map((n) => [n.id, userName(n, o.social[n.id]) ?? ""]),
  ) as Offers["social"],
});

/** Why these offers can't be saved, in words for staff. */
export function offersProblem(o: Offers): string | undefined {
  if (o.popup.on && !o.popup.title.trim()) return "Give the popup a heading.";
  if (!o.strip.lines.length) return "Add at least one line to the strip.";
  const wrong = networks.find((n) => userName(n, o.social[n.id]) === null);
  if (wrong) return `Check your ${wrong.name} username.`;
}
