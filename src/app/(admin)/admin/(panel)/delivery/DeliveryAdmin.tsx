"use client";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";
import { toast } from "sonner";
import { AdminHead, ListState } from "@/components/admin/AdminHead";
import { EditorPanel } from "@/components/admin/EditorPanel";
import { Pill } from "@/components/admin/Pill";
import { card, input } from "@/components/ui";
import {
  rulesKey,
  saveRules,
  useLagosNow,
  useShopRules,
} from "@/hooks/useShopRules";
import { listRows, type Row } from "@/lib/admin-settings";
import { API_URL } from "@/lib/api";
import { naira } from "@/lib/pricing";
import {
  clock,
  dayName,
  dayNames,
  hasArea,
  hoursOn,
  orderDay,
  orderLine,
  rulesProblem,
  shortDate,
  type DayHours,
  type Moment,
  type ShopRules,
} from "@/lib/shop-rules";
import { CustomerPreview } from "./CustomerPreview";

const time = `${input} w-auto! min-w-0 px-3! tabular-nums`;
const plainButton = "btn border border-cocoa/15 bg-white hover:bg-stone";
const textButton =
  "min-h-11 cursor-pointer text-sm font-bold underline underline-offset-4";
const note = "mt-1.5 text-sm text-cocoa/70";
const line = "flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3";

function Time({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <input
      type="time"
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={time}
    />
  );
}

/** What the shop is doing at this moment, from the saved rules. */
function RightNow({
  rules,
  now,
  onCloseEarly,
}: {
  rules: ShopRules;
  now: Moment;
  onCloseEarly: (date: string | undefined) => void;
}) {
  const hours = hoursOn(rules, now.date);
  const early = rules.closedEarly === now.date;
  const day = orderDay(rules, now, "delivery");
  const today = hours && day === now.date;
  return (
    <section
      aria-label="Right now"
      aria-live="polite"
      className={`flex flex-wrap items-center gap-x-4 gap-y-3 rounded-3xl p-5 sm:p-6 ${today ? "bg-[#DDF0C8]" : "bg-[#FFE7A3]"}`}
    >
      <p className="min-w-52 flex-1 text-sm">
        <b className="block text-lg leading-snug text-balance">
          {today
            ? `Taking same-day orders until ${clock(rules.orderBefore < hours.to ? rules.orderBefore : hours.to)}`
            : early
              ? "Closed early today"
              : !hours
                ? "Closed today"
                : now.time < hours.from
                  ? "Not open yet"
                  : "Same-day orders have closed"}
        </b>
        {today
          ? "This is what the shop is doing right now."
          : day
            ? `New orders are for ${dayName(day, now.date)}.`
            : `${orderLine(rules, now)[0]}.`}
      </p>
      {early ? (
        <button
          type="button"
          onClick={() => onCloseEarly(undefined)}
          className={plainButton}
        >
          Open again
        </button>
      ) : (
        hours &&
        now.time < hours.to && (
          <button
            type="button"
            onClick={() => onCloseEarly(now.date)}
            className={plainButton}
          >
            Close early today
          </button>
        )
      )}
    </section>
  );
}

function Fees() {
  const [open, setOpen] = useState<Row | null>(null);
  const q = useQuery({
    queryKey: ["delivery", "list"],
    queryFn: async () => (await listRows("delivery")).data,
  });
  return (
    <section className={card}>
      <h2 className="text-2xl">Delivery options and fees</h2>
      <p className={note}>New fees apply to new orders only.</p>
      {!q.data && <ListState pending={q.isPending} error={q.error} />}
      <ul className="mt-4 divide-y divide-cocoa/10 border-t border-cocoa/10">
        {q.data?.map((r) => (
          <li key={String(r.id)} className="flex items-center gap-4 py-2.5">
            <span className="min-w-0 flex-1 text-sm wrap-anywhere">
              <b className="mr-2 text-[15px]">{String(r.label)}</b>
              {!r.active && <Pill on={false}>Not offered</Pill>}
              <span className="block text-cocoa/70">
                {String(r.eta)}
                {!!Number(r.fee) &&
                  !!r.freeFrom &&
                  ` · Free from ${naira(Number(r.freeFrom))}`}
              </span>
            </span>
            <b className="tabular-nums">
              {Number(r.fee) ? naira(Number(r.fee)) : "Free"}
            </b>
            <button
              type="button"
              aria-label={`Edit ${r.label}`}
              onClick={() => setOpen(r)}
              className={textButton}
            >
              Edit
            </button>
          </li>
        ))}
      </ul>
      {open && (
        <EditorPanel
          key={String(open.id)}
          kind="delivery"
          row={open}
          title={String(open.label)}
          own={false}
          onClose={() => setOpen(null)}
        />
      )}
    </section>
  );
}

function Areas({
  areas,
  onChange,
}: {
  areas: string[];
  onChange: (areas: string[]) => void;
}) {
  return (
    <section className={card}>
      <h2 className="text-2xl">Delivery areas</h2>
      <p className={note}>
        Customers pick one of these at checkout. Nowhere else can be ordered to.
      </p>
      <ul className="my-4 flex flex-wrap gap-2">
        {areas.map((a) => (
          <li
            key={a}
            className="flex min-h-11 max-w-full items-center rounded-full border border-cocoa/15 pl-4 text-sm font-bold"
          >
            <span className="min-w-0 wrap-anywhere">{a}</span>
            <button
              type="button"
              aria-label={`Remove ${a}`}
              onClick={() => onChange(areas.filter((x) => x !== a))}
              className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-stone"
            >
              <X className="size-4" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <form
        className="flex gap-2.5"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const area = String(new FormData(form).get("area"))
            .trim()
            .replace(/\s+/g, " ");
          if (area && !hasArea(areas, area)) onChange([...areas, area]);
          form.reset();
        }}
      >
        <input
          name="area"
          required
          maxLength={40}
          pattern=".*[A-Za-z].*"
          title="Use the name of an area"
          aria-label="New delivery area"
          placeholder="Add an area, such as Ajah"
          autoComplete="off"
          className={`${input} min-w-0 flex-1`}
        />
        <button className={`${plainButton} shrink-0`}>Add area</button>
      </form>
    </section>
  );
}

function ClosedDays({
  days,
  today,
  onChange,
}: {
  days: ShopRules["closedDays"];
  today: string;
  onChange: (days: ShopRules["closedDays"]) => void;
}) {
  const coming = days.filter((d) => d.date >= today);
  return (
    <section className={card}>
      <h2 className="text-2xl">Closed days</h2>
      <p className={note}>
        Public holidays and days off. No delivery or pickup on these dates.
      </p>
      <ul className="my-4 divide-y divide-cocoa/10 border-y border-cocoa/10 text-sm">
        {coming.map((d) => (
          <li key={d.date} className="flex items-center gap-4 py-1.5">
            <span className="min-w-0 flex-1 wrap-anywhere">
              <b className="mr-3">
                {shortDate(d.date)} {d.date.slice(0, 4)}
              </b>
              {d.reason}
            </span>
            <button
              type="button"
              aria-label={`Remove ${shortDate(d.date)}`}
              onClick={() => onChange(days.filter((x) => x !== d))}
              className={textButton}
            >
              Remove
            </button>
          </li>
        ))}
        {!coming.length && (
          <li className="py-3.5 text-cocoa/70">No closed days added.</li>
        )}
      </ul>
      <form
        className="flex flex-wrap gap-2.5"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const f = new FormData(form);
          const date = String(f.get("date"));
          onChange(
            [
              ...days.filter((d) => d.date !== date),
              { date, reason: String(f.get("reason")).trim() },
            ].sort((a, b) => (a.date < b.date ? -1 : 1)),
          );
          form.reset();
        }}
      >
        <input
          name="date"
          type="date"
          required
          min={today}
          aria-label="Date closed"
          className={`${input} w-auto! flex-1`}
        />
        <input
          name="reason"
          maxLength={60}
          aria-label="Reason"
          placeholder="Reason, for staff only"
          autoComplete="off"
          className={`${input} w-auto! min-w-40 flex-[2]`}
        />
        <button className={plainButton}>Add day</button>
      </form>
    </section>
  );
}

const choices = [
  [
    "next",
    "Take orders for the next open day",
    "Customers see the new date before they pay.",
  ],
  [
    "stop",
    "Stop checkout until you open",
    "Customers keep their bag and come back later.",
  ],
] as const;

function Rules({ saved, now }: { saved: ShopRules; now: Moment }) {
  const client = useQueryClient();
  const [draft, setDraft] = useState(saved);
  const [problem, setProblem] = useState("");
  const changed = JSON.stringify(draft) !== JSON.stringify(saved);

  const change = (part: Partial<ShopRules>) => {
    setDraft({ ...draft, ...part });
    setProblem("");
  };
  const changeDay = (i: number, part: Partial<DayHours>) =>
    change({
      days: draft.days.map((d, j) => (j === i ? { ...d, ...part } : d)),
    });

  const store = useMutation({
    mutationFn: saveRules,
    onSuccess: (rules) => client.setQueryData(rulesKey, rules),
    onError: () => toast.error("That didn’t save. Try again."),
  });
  const save = () => {
    const wrong = rulesProblem(draft);
    if (wrong) return setProblem(wrong);
    const next = {
      ...draft,
      closedDays: draft.closedDays.filter((d) => d.date >= now.date),
    };
    setDraft(next);
    store.mutate(next, { onSuccess: () => toast.success("Rules saved") });
  };
  /** Works straight away, and leaves other unsaved changes alone. */
  const closeEarly = (closedEarly: string | undefined) => {
    setDraft({ ...draft, closedEarly });
    store.mutate(
      { ...saved, closedEarly },
      {
        onSuccess: () =>
          toast.success(closedEarly ? "Closed for today" : "Open again"),
      },
    );
  };

  useEffect(() => {
    if (!changed) return;
    const ask = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [changed]);

  // Same-day orders can't outlast a day that closes sooner, so say which one.
  const soonest = draft.days.findIndex(
    (d) => d.open && d.to && d.to < draft.orderBefore,
  );

  return (
    <>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid min-w-0 gap-5">
          <RightNow rules={saved} now={now} onCloseEarly={closeEarly} />

          <section className={card}>
            <h2 className="text-2xl">Opening hours</h2>
            <p className={note}>Shown on the contact page.</p>
            <ul className="mt-4 divide-y divide-cocoa/10 border-y border-cocoa/10">
              {draft.days.map((d, i) => (
                <li
                  key={dayNames[i]}
                  className="grid min-h-16 grid-cols-[1fr_auto] items-center gap-x-4 py-2 text-sm sm:grid-cols-[7rem_6.5rem_1fr]"
                >
                  <b className="text-[15px]">{dayNames[i]}</b>
                  <label className="flex min-h-11 cursor-pointer items-center gap-2.5 font-bold">
                    <input
                      type="checkbox"
                      role="switch"
                      aria-label={`${dayNames[i]} open`}
                      checked={d.open}
                      onChange={(e) => changeDay(i, { open: e.target.checked })}
                      className="relative h-6 w-10.5 shrink-0 cursor-pointer appearance-none rounded-full bg-cocoa/45 transition-colors before:absolute before:top-0.75 before:left-0.75 before:size-4.5 before:rounded-full before:bg-white before:transition-transform checked:bg-leaf checked:before:translate-x-4.5 motion-reduce:before:transition-none"
                    />
                    {d.open ? "Open" : "Closed"}
                  </label>
                  {d.open ? (
                    <span className="flex items-center gap-2 max-sm:col-span-2 max-sm:*:[input]:flex-1 sm:justify-end">
                      <Time
                        label={`${dayNames[i]} opens`}
                        value={d.from}
                        onChange={(from) => changeDay(i, { from })}
                      />
                      to
                      <Time
                        label={`${dayNames[i]} closes`}
                        value={d.to}
                        onChange={(to) => changeDay(i, { to })}
                      />
                    </span>
                  ) : (
                    <span className="text-right text-cocoa/70 max-sm:hidden">
                      No orders this day
                    </span>
                  )}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                const { from, to } = draft.days[0];
                change({ days: draft.days.map((d) => ({ ...d, from, to })) });
              }}
              className={`${textButton} mt-2`}
            >
              Use Monday’s times for every day
            </button>
          </section>

          <section className={`${card} text-sm`}>
            <h2 className="text-2xl">Order times</h2>
            <div className="mt-4 divide-y divide-cocoa/10 border-y border-cocoa/10">
              <div className={line}>
                <p>
                  <b className="block text-[15px]">Same-day delivery</b>
                  <span className="text-cocoa/70">
                    Order before this time to get it today.
                  </span>
                </p>
                <Time
                  label="Same-day delivery, order before"
                  value={draft.orderBefore}
                  onChange={(orderBefore) => change({ orderBefore })}
                />
                {soonest >= 0 && (
                  <p className="w-full rounded-xl bg-[#FFF3CD] px-3.5 py-2.5">
                    You close at {clock(draft.days[soonest].to)} on{" "}
                    {dayNames[soonest]}, so same-day orders stop then.
                  </p>
                )}
              </div>
              <div className={line}>
                <p>
                  <b className="block text-[15px]">Store pickup</b>
                  <span className="text-cocoa/70">
                    When customers can collect.
                  </span>
                </p>
                <span className="flex items-center gap-2">
                  <Time
                    label="Pickup from"
                    value={draft.pickupFrom}
                    onChange={(pickupFrom) => change({ pickupFrom })}
                  />
                  to
                  <Time
                    label="Pickup until"
                    value={draft.pickupTo}
                    onChange={(pickupTo) => change({ pickupTo })}
                  />
                </span>
              </div>
              <div className={line}>
                <p>
                  <b className="block text-[15px]">Custom cakes</b>
                  <span className="text-cocoa/70">
                    How much notice a bespoke cake needs.
                  </span>
                </p>
                <label className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={336}
                    aria-label="Hours of notice for a custom cake"
                    value={draft.cakeHours || ""}
                    onChange={(e) =>
                      change({ cakeHours: Number(e.target.value) })
                    }
                    className={`${time} w-22!`}
                  />
                  hours
                </label>
              </div>
            </div>
            <fieldset className="mt-4 min-w-0">
              <legend className="text-[15px] font-bold">
                When same-day orders have closed
              </legend>
              <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                {choices.map(([value, title, text]) => (
                  <label
                    key={value}
                    className="flex cursor-pointer gap-3 rounded-2xl border-2 border-cocoa/12 p-3.5 has-checked:border-cocoa has-checked:bg-[#FFF3CD]"
                  >
                    <input
                      type="radio"
                      name="after"
                      checked={draft.afterCutOff === value}
                      onChange={() => change({ afterCutOff: value })}
                      className="size-5 shrink-0 accent-cocoa"
                    />
                    <span>
                      <b className="block">{title}</b>
                      {text}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </section>

          <Fees />
          <Areas areas={draft.areas} onChange={(areas) => change({ areas })} />
          <ClosedDays
            days={draft.closedDays}
            today={now.date}
            onChange={(closedDays) => change({ closedDays })}
          />
        </div>
        <CustomerPreview rules={draft} now={now} />
      </div>

      {changed && (
        <div className="sticky bottom-3 z-10 flex items-center justify-end gap-2.5 max-sm:has-[[role=alert]]:flex-wrap rounded-2xl border border-cocoa/15 bg-white p-3 shadow-lg sm:pl-5">
          {problem ? (
            <p role="alert" className="mr-auto text-sm font-bold text-berry max-sm:w-full">
              {problem}
            </p>
          ) : (
            <p role="status" className="mr-auto min-w-0 text-sm font-bold">
              Changes not saved
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              setDraft(saved);
              setProblem("");
            }}
            className={plainButton}
          >
            Undo
          </button>
          <button
            type="button"
            disabled={store.isPending}
            onClick={save}
            className="btn shrink-0 bg-pink whitespace-nowrap text-white hover:bg-pink/90"
          >
            Save changes
          </button>
        </div>
      )}
    </>
  );
}

export function DeliveryAdmin() {
  const { rules, ready } = useShopRules();
  const now = useLagosNow();
  return (
    <>
      <AdminHead
        title="Delivery and hours"
        note={
          API_URL
            ? "Fees can be changed here. Opening hours, order times, areas and closed days still need their API part."
            : "When you are open, when orders close and where you deliver. Checkout follows these rules."
        }
      />
      {API_URL ? (
        <Fees />
      ) : ready && now ? (
        <Rules saved={rules} now={now} />
      ) : (
        <ListState pending />
      )}
    </>
  );
}
