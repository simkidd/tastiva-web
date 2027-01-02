"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { card, input } from "@/components/ui";
import { listRows } from "@/lib/admin-settings";
import { naira } from "@/lib/pricing";
import {
  addDays,
  choice,
  closedText,
  orderLine,
  rulesProblem,
  shortDate,
  type Moment,
  type ShopRules,
} from "@/lib/shop-rules";

const small = "mb-1.5 block text-xs font-bold text-cocoa/70";

/** The home page line and the checkout choices for any day and time, before the rules are saved. */
export function CustomerPreview({
  rules,
  now,
}: {
  rules: ShopRules;
  now: Moment;
}) {
  const [date, setDate] = useState(now.date);
  const [time, setTime] = useState(now.time);
  const methods = useQuery({
    queryKey: ["delivery", "list"],
    queryFn: async () => (await listRows("delivery")).data,
  }).data?.filter((r) => r.active);
  const at = { date, time: time || now.time };
  const problem = rulesProblem(rules);
  const options = problem
    ? []
    : (methods ?? []).map((r) => ({
        id: String(r.id),
        label: String(r.label),
        fee: Number(r.fee) ? naira(Number(r.fee)) : "Free",
        ...choice(rules, at, r.id === "pickup" ? "pickup" : "delivery"),
      }));
  const open = options.some((o) => o.day);
  const [title, text] = problem ? [] : orderLine(rules, at);

  return (
    <aside
      aria-label="What customers see"
      className={`${card} text-sm xl:sticky xl:top-21`}
    >
      <h2 className="text-2xl">What customers see</h2>
      <p className="mt-1.5 text-cocoa/70">
        Pick a day and time to check your rules.
      </p>
      <div className="my-4 grid grid-cols-2 gap-2">
        <label className="font-bold">
          Day
          <select
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={`${input} mt-1 px-3! font-normal`}
          >
            {Array.from({ length: 14 }, (_, i) => addDays(now.date, i)).map(
              (d, i) => (
                <option key={d} value={d}>
                  {i ? shortDate(d) : "Today"}
                </option>
              ),
            )}
          </select>
        </label>
        <label className="font-bold">
          Time
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className={`${input} mt-1 px-3! font-normal`}
          />
        </label>
      </div>
      <div
        aria-live="polite"
        className="rounded-2xl border border-cocoa/12 bg-cream p-4"
      >
        {problem ? (
          <p className="font-bold">{problem}</p>
        ) : (
          <>
            <span className={small}>On the home page</span>
            <p>
              <b className="block text-base">{title}</b>
              {text}
            </p>
            <div className="mt-4 border-t border-cocoa/12 pt-4">
              <span className={small}>At checkout</span>
              <ul className="grid gap-2">
                {options.map((o) => (
                  <li
                    key={o.id}
                    className={`flex justify-between gap-3 rounded-xl border border-cocoa/15 bg-white px-3 py-2.5 ${o.day ? "" : "text-cocoa/60"}`}
                  >
                    <span className="min-w-0 wrap-anywhere">
                      <b className="block">{o.label}</b>
                      {o.text}
                    </span>
                    <b className="tabular-nums">{o.fee}</b>
                  </li>
                ))}
              </ul>
              {methods && !open && (
                <p className="mt-3 rounded-xl bg-[#FFF3CD] p-3">
                  <b className="block">We are closed right now</b>
                  {closedText(rules, at)}
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
