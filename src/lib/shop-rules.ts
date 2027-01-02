// When the shop is open, when orders close and where they go. Storage is in hooks/useShopRules.
// Times are "HH:MM" and dates "YYYY-MM-DD", so both compare in order as plain text.
export type DayHours = { open: boolean; from: string; to: string };
export type ShopRules = {
  /** Monday first. */
  days: DayHours[];
  /** Same-day delivery closes at this time. */
  orderBefore: string;
  pickupFrom: string;
  pickupTo: string;
  /** Notice a custom cake needs. */
  cakeHours: number;
  /** Once same-day orders close: take them for the next open day, or stop until the shop opens. */
  afterCutOff: "next" | "stop";
  areas: string[];
  closedDays: { date: string; reason: string }[];
  /** The one day staff closed early. */
  closedEarly?: string;
};
export type Moment = { date: string; time: string };
export type Method = "delivery" | "pickup";

/** Used until staff save their own. */
export const standardRules: ShopRules = {
  days: Array.from({ length: 7 }, () => ({
    open: true,
    from: "08:00",
    to: "21:00",
  })),
  orderBefore: "19:00",
  pickupFrom: "08:30",
  pickupTo: "20:30",
  cakeHours: 48,
  afterCutOff: "next",
  areas: ["Lekki", "Victoria Island", "Ikoyi", "Surulere", "Yaba", "Ikeja"],
  closedDays: [],
};

export const dayNames = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

/** The date and time in Lagos, which is UTC+1 all year. */
export const lagosNow = (ms = Date.now()): Moment => {
  const iso = new Date(ms + 3_600_000).toISOString();
  return { date: iso.slice(0, 10), time: iso.slice(11, 16) };
};
export const addDays = (date: string, days: number) =>
  new Date(Date.parse(`${date}T12:00Z`) + days * 86_400_000)
    .toISOString()
    .slice(0, 10);

const earlier = (a: string, b: string) => (a < b ? a : b);
const later = (a: string, b: string) => (a > b ? a : b);

/** That date's opening hours, or null when the shop is closed. */
export function hoursOn(rules: ShopRules, date: string): DayHours | null {
  const weekday = (new Date(`${date}T12:00Z`).getUTCDay() + 6) % 7;
  const hours = rules.days[weekday];
  return hours.open &&
    rules.closedEarly !== date &&
    !rules.closedDays.some((d) => d.date === date)
    ? hours
    : null;
}

/** When orders for that date can be collected, or null when they can't. */
function pickupOn(rules: ShopRules, date: string) {
  const hours = hoursOn(rules, date);
  if (!hours) return null;
  const from = later(rules.pickupFrom, hours.from);
  const to = earlier(rules.pickupTo, hours.to);
  return from < to ? { from, to } : null;
}

const nextDay = (date: string, works: (date: string) => unknown) => {
  for (let i = 1; i <= 60; i++) {
    const day = addDays(date, i);
    if (works(day)) return day;
  }
  return null;
};

/** The date an order placed now is for, or null when it can't be ordered now. */
export function orderDay(
  rules: ShopRules,
  now: Moment,
  method: Method,
): string | null {
  const hours = hoursOn(rules, now.date);
  const until =
    method === "pickup"
      ? pickupOn(rules, now.date)?.to
      : hours && earlier(rules.orderBefore, hours.to);
  const stops = rules.afterCutOff === "stop";
  if (hours && until && now.time < until && !(stops && now.time < hours.from))
    return now.date;
  if (stops) return null;
  return nextDay(now.date, (d) =>
    method === "pickup" ? pickupOn(rules, d) : hoursOn(rules, d),
  );
}

/** When the shop next opens its doors. */
function nextOpening(rules: ShopRules, now: Moment): Moment | null {
  const today = hoursOn(rules, now.date);
  if (today && now.time < today.from)
    return { date: now.date, time: today.from };
  const date = nextDay(now.date, (d) => hoursOn(rules, d));
  return date ? { date, time: hoursOn(rules, date)!.from } : null;
}

/** "19:00" as "7:00 PM". */
export function clock(time: string) {
  const [h, m] = time.split(":");
  return `${Number(h) % 12 || 12}:${m} ${Number(h) < 12 ? "AM" : "PM"}`;
}
/** "Sun 3 Jan" */
export const shortDate = (date: string) => {
  const d = new Date(`${date}T12:00Z`);
  const part = (options: Intl.DateTimeFormatOptions) =>
    d.toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });
  return `${part({ weekday: "short" })} ${d.getUTCDate()} ${part({ month: "short" })}`;
};
/** "today", "tomorrow" or "Mon 4 Jan" */
export const dayName = (date: string, today: string) =>
  date === today
    ? "today"
    : date === addDays(today, 1)
      ? "tomorrow"
      : shortDate(date);

/** The line about ordering on the home page: a bold part, then a smaller one. */
export function orderLine(rules: ShopRules, now: Moment): [string, string] {
  const hours = hoursOn(rules, now.date);
  const delivery = orderDay(rules, now, "delivery");
  if (hours && delivery === now.date)
    return [
      `Order before ${clock(earlier(rules.orderBefore, hours.to))}`,
      "for same-day delivery",
    ];
  const why = !hours
    ? "We are closed today"
    : now.time < hours.from
      ? "We are not open yet"
      : "Same-day delivery has closed";
  if (delivery) return [`Order now for ${dayName(delivery, now.date)}`, why];
  if (orderDay(rules, now, "pickup") === now.date)
    return [`Pickup until ${clock(pickupOn(rules, now.date)!.to)} today`, why];
  const next = nextOpening(rules, now);
  return [
    next
      ? `We open ${dayName(next.date, now.date)} at ${clock(next.time)}`
      : "Closed for now",
    why,
  ];
}

/** What checkout says under a delivery or pickup choice. `day` is null when it can't be chosen. */
export function choice(rules: ShopRules, now: Moment, method: Method) {
  const day = orderDay(rules, now, method);
  if (!day) return { day, text: "Closed for now" };
  const name = dayName(day, now.date);
  const text = name[0].toUpperCase() + name.slice(1);
  const pickup = method === "pickup" && pickupOn(rules, day);
  if (!pickup) return { day, text };
  return {
    day,
    text:
      day === now.date && now.time >= pickup.from
        ? `${text}, until ${clock(pickup.to)}`
        : `${text}, ${clock(pickup.from)} to ${clock(pickup.to)}`,
  };
}

/** Shown at checkout while nothing can be ordered. */
export const closedText = (rules: ShopRules, now: Moment) => {
  const next = nextOpening(rules, now);
  return next
    ? `Your bag is saved. Checkout opens ${dayName(next.date, now.date)} at ${clock(next.time)}.`
    : "Your bag is saved. Please check back soon.";
};

/** "Mon – Sun · 8:00 AM – 9:00 PM", with neighbouring days that share their hours together. */
export function hoursText({ days }: ShopRules) {
  const groups: { from: number; to: number; hours: string }[] = [];
  days.forEach((d, i) => {
    const hours = d.open ? `${clock(d.from)} – ${clock(d.to)}` : "Closed";
    const last = groups.at(-1);
    if (last?.hours === hours) last.to = i;
    else groups.push({ from: i, to: i, hours });
  });
  const name = (i: number) => dayNames[i].slice(0, 3);
  return groups
    .map(
      (g) =>
        `${name(g.from)}${g.to > g.from ? ` – ${name(g.to)}` : ""} · ${g.hours}`,
    )
    .join(", ");
}

/** "Lekki, Yaba and Ikeja" */
export const areaList = ({ areas }: ShopRules) =>
  areas.length < 2
    ? areas.join()
    : `${areas.slice(0, -1).join(", ")} and ${areas.at(-1)}`;

const plain = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
export const hasArea = (areas: string[], area: string) =>
  areas.some((a) => plain(a) === plain(area));

/** An address saved as "Lekki Phase 1" is in Lekki. The street keeps the exact words for the rider. */
export function inArea(
  { street, city }: { street: string; city: string },
  areas: string[],
) {
  const area =
    areas
      .filter((a) => ` ${plain(city)} `.includes(` ${plain(a)} `))
      .sort((a, b) => b.length - a.length)[0] ?? "";
  return {
    area,
    street: plain(area) === plain(city) ? street : `${street}, ${city}`,
  };
}

/** Why these rules can't be saved, in words for staff. */
export function rulesProblem(r: ShopRules): string | undefined {
  const open = r.days.filter((d) => d.open);
  const times = open.flatMap((d) => [d.from, d.to]);
  if ([...times, r.orderBefore, r.pickupFrom, r.pickupTo].some((t) => !t))
    return "Fill in every time.";
  for (const [i, d] of r.days.entries()) {
    if (!d.open) continue;
    if (d.from >= d.to) return `${dayNames[i]} has to close after it opens.`;
    if (r.afterCutOff === "stop" && r.orderBefore <= d.from)
      return `Same-day delivery closes before you open on ${dayNames[i]}. Pick a later time.`;
  }
  if (r.pickupFrom >= r.pickupTo) return "Pickup has to end after it starts.";
  if (!Number.isInteger(r.cakeHours) || r.cakeHours < 1 || r.cakeHours > 336)
    return "Notice for custom cakes has to be 1 to 336 hours.";
  if (!r.areas.length) return "Add at least one delivery area.";
}
