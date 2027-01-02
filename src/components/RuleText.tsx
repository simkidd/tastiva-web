"use client";
import { useLagosNow, useShopRules } from "@/hooks/useShopRules";
import {
  areaList,
  clock,
  hoursText,
  orderLine,
  type ShopRules,
} from "@/lib/shop-rules";

const texts = {
  orderBefore: (r: ShopRules) => clock(r.orderBefore),
  pickup: (r: ShopRules) => `${clock(r.pickupFrom)} to ${clock(r.pickupTo)}`,
  hours: hoursText,
  cakeHours: (r: ShopRules) =>
    `${r.cakeHours} ${r.cakeHours === 1 ? "hour" : "hours"}`,
  areas: areaList,
  areaCount: ({ areas }: ShopRules) =>
    `${areas.length} Lagos ${areas.length === 1 ? "area" : "areas"}`,
};

/** One of the shop's rules in words, for pages that are made on the server. */
export function RuleText({ show }: { show: keyof typeof texts }) {
  return texts[show](useShopRules().rules);
}

/** What ordering right now gets you, for the home page. */
export function OrderLine() {
  const { rules } = useShopRules();
  const now = useLagosNow();
  const [title, text] = now
    ? orderLine(rules, now)
    : [`Order before ${clock(rules.orderBefore)}`, "for same-day delivery"];
  return (
    <p>
      <b className="block text-base">{title}</b>
      {text}
    </p>
  );
}

/** How many areas, and which, for the home page. */
export function AreaLine() {
  const { rules } = useShopRules();
  const count = rules.areas.length;
  return (
    <p className="min-w-0 wrap-anywhere">
      <b className="block text-base">
        {count} {count === 1 ? "area" : "areas"} in Lagos
      </b>
      {areaList(rules)}
    </p>
  );
}

export function AreaChips() {
  return (
    <ul className="mt-5 flex flex-wrap gap-2">
      {useShopRules().rules.areas.map((area) => (
        <li
          key={area}
          className="rounded-full border border-cocoa/12 bg-white px-4 py-2.5 text-sm font-bold wrap-anywhere"
        >
          {area}
        </li>
      ))}
    </ul>
  );
}
