"use client";
import Link from "next/link";
import { useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, X } from "lucide-react";
import { Strip } from "@/components/Marquee";
import { PromoCard } from "@/components/PromoCard";
import { SocialIcons } from "@/components/SocialLinks";
import { Switch } from "@/components/admin/Switch";
import { card, input } from "@/components/ui";
import { codeState, listRows, type Row } from "@/lib/admin-settings";
import { networks, stripLines, userName, type Offers } from "@/lib/offers";
import { naira } from "@/lib/pricing";
import { standardDetails } from "@/lib/storefront";

type Edit = {
  offers: Offers;
  onChange: (offers: Offers) => void;
};
const note = "mt-1.5 text-sm text-cocoa/70";
const why: Record<string, string> = {
  Off: "is switched off",
  Expired: "has expired",
  "Used up": "is used up",
  Missing: "no longer exists",
};

/** The popup's code from the Discounts page, and whether customers can use it. */
function useCode(code: string) {
  const { data: rows } = useQuery({
    queryKey: ["discounts", "list"],
    queryFn: async () => (await listRows("discounts")).data,
  });
  const row = rows?.find((r) => r.code === code);
  const state = row ? codeState(row) : rows ? "Missing" : "";
  return {
    rows: rows ?? [],
    state,
    discount:
      row && state === "Active"
        ? { code, percent: Number(row.percent), minimum: Number(row.minimum) }
        : undefined,
  };
}

export function PopupCard({ offers, onChange }: Edit) {
  const { popup } = offers;
  const { rows, state, discount } = useCode(popup.code);
  const change = (part: Partial<Offers["popup"]>) =>
    onChange({ ...offers, popup: { ...popup, ...part } });
  const percentOf = (code: string) =>
    rows.find((r: Row) => r.code === code)?.percent;
  const text = (
    name: "label" | "title" | "text",
    label: string,
    maxLength: number,
  ) => (
    <label className="block space-y-1 font-bold">
      <span>{label}</span>
      <input
        value={popup[name]}
        maxLength={maxLength}
        onChange={(e) => change({ [name]: e.target.value })}
        className={`${input} font-normal`}
      />
    </label>
  );

  return (
    <section className={`${card} text-sm`}>
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-2xl">Popup offer</h2>
        <Switch
          label="Popup offer"
          checked={popup.on}
          onChange={(on) => change({ on })}
        >
          {popup.on ? "On" : "Off"}
        </Switch>
      </div>
      <p className={note}>
        Shown once to each visitor for each code, after they scroll a little.
        Never during checkout.
      </p>
      {popup.on && (
        <div className="mt-4 space-y-4">
          <div className="space-y-1">
            <label className="block space-y-1 font-bold">
              <span>Discount code</span>
              <select
                value={popup.code}
                onChange={(e) => {
                  const code = e.target.value;
                  change({
                    code,
                    // "10% off your bag" follows the new code.
                    title: popup.title.replace(
                      `${percentOf(popup.code)}%`,
                      `${percentOf(code)}%`,
                    ),
                  });
                }}
                className={`${input} font-normal`}
              >
                {state === "Missing" && <option>{popup.code}</option>}
                {rows.map((r) => (
                  <option key={String(r.code)} value={String(r.code)}>
                    {String(r.code)}, {String(r.percent)}% off
                    {codeState(r) === "Active" ? "" : ` (${why[codeState(r)]})`}
                  </option>
                ))}
              </select>
            </label>
            <p className="text-cocoa/70">
              From your{" "}
              <Link
                href="/admin/discounts"
                className="font-bold underline underline-offset-4"
              >
                Discounts page
              </Link>
              . The minimum order always matches the code.
            </p>
          </div>
          {state && (
            <p
              role="status"
              className={`rounded-xl px-4 py-3 ${discount ? "bg-[#DDF0C8]" : "bg-[#FFE7A3]"}`}
            >
              <b className="block">
                {discount
                  ? `${discount.percent}% off, ${discount.minimum ? `orders from ${naira(discount.minimum)}` : "no minimum order"}`
                  : `${popup.code} ${why[state]}`}
              </b>
              {discount
                ? "When this code ends, the popup and the strip stop showing it."
                : "Customers don’t see it in the popup or the strip. Pick another code, or switch this one on in Discounts."}
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            {text("label", "Small label", 24)}
            {text("title", "Heading", 40)}
          </div>
          {text("text", "Text", 120)}
          <p className="text-cocoa/70">The minimum order is added for you.</p>
        </div>
      )}
    </section>
  );
}

const iconButton =
  "grid h-11 w-10 shrink-0 cursor-pointer place-items-center rounded-xl hover:bg-stone disabled:cursor-default disabled:opacity-25 disabled:hover:bg-transparent";

export function StripCard({ offers, onChange }: Edit) {
  const list = useRef<HTMLUListElement>(null);
  const { strip } = offers;
  const { lines } = strip;
  const change = (part: Partial<Offers["strip"]>) =>
    onChange({ ...offers, strip: { ...strip, ...part } });
  const move = (from: number, by: 1 | -1) => {
    const next = [...lines];
    [next[from], next[from + by]] = [next[from + by], next[from]];
    change({ lines: next });
    // Stay on the line that moved, so it can be moved again.
    requestAnimationFrame(() => {
      const row = list.current?.children[from + by];
      const same = row?.querySelector<HTMLButtonElement>(
        `[data-by="${by}"]:enabled`,
      );
      (same ?? row?.querySelector<HTMLButtonElement>("button:enabled"))?.focus();
    });
  };

  return (
    <section className={`${card} text-sm`}>
      <h2 className="text-2xl">Scrolling strip</h2>
      <p className={note}>
        The moving line under the food wheel on the home page.
      </p>
      <ul
        ref={list}
        className="my-4 divide-y divide-cocoa/10 border-y border-cocoa/10"
      >
        {lines.map((text, i) => (
          <li key={text} className="flex min-h-13 items-center gap-1">
            <span className="min-w-0 flex-1 font-bold wrap-anywhere">
              {text}
            </span>
            {([-1, 1] as const).map((by) => (
              <button
                key={by}
                type="button"
                data-by={by}
                aria-label={`Move ${text} ${by < 0 ? "up" : "down"}`}
                disabled={lines[i + by] === undefined}
                onClick={() => move(i, by)}
                className={iconButton}
              >
                {by < 0 ? (
                  <ArrowUp className="size-4" aria-hidden />
                ) : (
                  <ArrowDown className="size-4" aria-hidden />
                )}
              </button>
            ))}
            <button
              type="button"
              aria-label={`Remove ${text}`}
              onClick={() => change({ lines: lines.filter((l) => l !== text) })}
              className={iconButton}
            >
              <X className="size-4" aria-hidden />
            </button>
          </li>
        ))}
        {!lines.length && <li className="py-3.5 text-cocoa/70">No lines yet.</li>}
      </ul>
      <form
        className="flex gap-2.5"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const text = String(new FormData(form).get("line")).trim();
          const known = lines.some(
            (l) => l.toLowerCase() === text.toLowerCase(),
          );
          if (text && !known) change({ lines: [...lines, text] });
          form.reset();
        }}
      >
        <input
          name="line"
          required
          maxLength={40}
          aria-label="New line"
          placeholder="Add a line, such as New: mango parfait"
          autoComplete="off"
          className={`${input} min-w-0 flex-1`}
        />
        <button
          disabled={lines.length >= 12}
          className="btn shrink-0 border border-cocoa/15 bg-white hover:bg-stone"
        >
          Add line
        </button>
      </form>
      <div className="mt-3">
        <Switch
          checked={strip.showOffer}
          onChange={(showOffer) => change({ showOffer })}
        >
          Also show the popup’s offer while its code works
        </Switch>
      </div>
    </section>
  );
}

export function SocialCard({ offers, onChange }: Edit) {
  return (
    <section className={`${card} text-sm`}>
      <h2 className="text-2xl">Social links</h2>
      <p className={note}>
        Type your username or paste the link. Leave one empty to hide its icon.
      </p>
      <div className="mt-4 divide-y divide-cocoa/10 border-t border-cocoa/10">
        {networks.map((n) => {
          const typed = offers.social[n.id];
          const user = userName(n, typed);
          return (
            <div
              key={n.id}
              className="grid items-center gap-x-4 gap-y-1 py-3 sm:grid-cols-[7rem_1fr]"
            >
              <label htmlFor={`social-${n.id}`} className="text-[15px] font-bold">
                {n.name}
              </label>
              <input
                id={`social-${n.id}`}
                value={typed}
                maxLength={200}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="yourshop"
                aria-invalid={user === null}
                aria-describedby={`social-${n.id}-note`}
                onChange={(e) =>
                  onChange({
                    ...offers,
                    social: { ...offers.social, [n.id]: e.target.value },
                  })
                }
                className={`${input} aria-invalid:border-berry`}
              />
              <p
                id={`social-${n.id}-note`}
                className={`wrap-anywhere sm:col-start-2 ${user === null ? "font-bold text-berry" : "text-cocoa/70"}`}
              >
                {user === null
                  ? `Use your ${n.name} username or link.`
                  : user
                    ? `Opens ${n.url}${user}`
                    : "Hidden"}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

const small = "mt-4 mb-1.5 block text-xs font-bold text-cocoa/70";

/** The real strip, popup and icons, drawn from changes that aren't saved yet. */
export function OffersPreview({
  offers,
  announcement,
  tab,
}: {
  offers: Offers;
  announcement: string;
  tab: string;
}) {
  const { state, discount } = useCode(offers.popup.code);
  const lines = stripLines(offers, discount);
  return (
    <aside
      aria-label="What customers see"
      className={`${card} min-w-0 text-sm xl:sticky xl:top-21`}
    >
      <h2 className="text-2xl">What customers see</h2>
      {tab === "links" ? (
        <>
          <span className={small}>Bottom of every page</span>
          <div className="rounded-2xl bg-cocoa p-4">
            <SocialIcons social={offers.social} />
          </div>
        </>
      ) : (
        <>
          <span className={small}>Top of every page</span>
          <p className="rounded-xl bg-cocoa px-4 py-1.5 text-center text-xs font-medium wrap-anywhere text-white/90">
            {announcement.trim() || standardDetails.announcement}
          </p>
          <span className={small}>Scrolling strip</span>
          <div className="overflow-hidden rounded-xl">
            <Strip lines={lines} />
          </div>
          <span className={small}>Popup</span>
          {offers.popup.on && discount ? (
            <div inert className="rounded-2xl bg-cocoa/60 p-4">
              <PromoCard
                popup={offers.popup}
                discount={discount}
                actions={
                  <span className="btn w-full bg-pink text-white">
                    Shop now →
                  </span>
                }
              />
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-cocoa/30 p-4 text-center">
              {!offers.popup.on
                ? "The popup is off."
                : state && `No popup, because ${offers.popup.code} ${why[state]}.`}
            </p>
          )}
        </>
      )}
    </aside>
  );
}
