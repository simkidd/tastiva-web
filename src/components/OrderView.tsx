"use client";
import { useQuery } from "@tanstack/react-query";
import { Check, X } from "lucide-react";
import Link from "next/link";
import { useEffect, type ReactNode } from "react";
import { API_URL, ApiError } from "@/lib/api";
import { findOrder } from "@/lib/orders";
import { naira } from "@/lib/pricing";
import { shortDate } from "@/lib/shop-rules";
import { finishPaying, progress, type TrackedOrder } from "@/lib/tracking";
import { useCart } from "@/stores/cart.store";
import { card } from "./ui";

/** Empties the bag once the order it was for has been paid. */
export function useEmptyPaidBag(paidOrder?: string) {
  const clear = useCart((s) => s.clear);
  useEffect(() => {
    if (!paidOrder) return;
    // Load the saved bag first, or it would come back after being emptied.
    void Promise.resolve(useCart.persist.rehydrate()).then(() => {
      if (finishPaying(paidOrder)) clear();
    });
  }, [paidOrder, clear]);
}

const missing = (e: unknown) => e instanceof ApiError && e.status === 404;

export function useOrder(number: string) {
  const wanted = number.trim().toUpperCase();
  const order = useQuery<TrackedOrder | null>({
    queryKey: ["order", wanted],
    queryFn: () =>
      findOrder(wanted).catch((e) => {
        if (missing(e)) return null;
        throw e;
      }),
    retry: 1,
    // Keeps the progress up to date while someone is watching it.
    refetchInterval: ({ state: { data } }) =>
      API_URL && data && !progress(data).finished ? 60_000 : false,
  });
  useEmptyPaidBag(order.data?.paid ? order.data.number : undefined);
  return order;
}

/** What to show while there is no order: loading, a lost connection, or none found. */
export function NoOrder({
  number,
  order,
}: {
  number: string;
  order: ReturnType<typeof useOrder>;
}) {
  if (order.isPending)
    return (
      <p role="status" className={`${card} py-14 text-center font-bold`}>
        Looking for your order…
      </p>
    );
  if (order.isError)
    return (
      <div role="alert" className={`${card} py-10 text-center`}>
        <h2 className="text-3xl">Your order didn’t load</h2>
        <p className="mt-2.5">Check your connection, then try again.</p>
        <button
          type="button"
          onClick={() => order.refetch()}
          className="btn mt-5 bg-cocoa text-white"
        >
          Try again
        </button>
      </div>
    );
  return (
    <div role="status" className={`${card} py-10 text-center`}>
      <h2 className="text-3xl">We can’t find that order</h2>
      <p className="mx-auto mt-2.5 max-w-[44ch] wrap-anywhere">
        Check the number <b>{number}</b>. To keep orders private, we only show
        them on the device you ordered with
        {API_URL && " or when you’re signed in to the account you used"}.
      </p>
      <Link href="/contact" className="btn mt-5 bg-cocoa text-white">
        Contact us
      </Link>
    </div>
  );
}

export function OrderSteps({ order }: { order: TrackedOrder }) {
  const { cancelled, unpaid, steps, finished } = progress(order);
  if (cancelled)
    return (
      <p className="mt-4.5 flex items-center gap-3 rounded-2xl bg-blush p-4">
        <X size={22} className="shrink-0 text-berry" aria-hidden="true" />
        <span>
          <b className="block">This order was cancelled</b>
          If you paid for it, contact us about your refund.
        </span>
      </p>
    );

  return (
    <>
      {unpaid && (
        <p className="mt-4.5 rounded-2xl bg-[#FFF3CD] p-4">
          <b className="block">We haven’t received a payment yet</b>
          If you have just paid, this can take a few minutes to update.
        </p>
      )}
      <ol className="mt-4.5">
        {steps.map(({ label, done, current }) => (
          <li
            key={label}
            aria-current={current ? "step" : undefined}
            className={`relative pb-5.5 pl-11 font-semibold before:absolute before:top-6.5 before:bottom-0 before:left-3 before:w-0.5 last:pb-0 last:before:hidden ${done ? "before:bg-leaf" : "before:bg-[#EFE7EA]"}`}
          >
            <span
              className={`absolute top-0 left-0 grid size-6.5 place-items-center rounded-full text-white ${done ? "bg-leaf" : "bg-[#EFE7EA]"}`}
            >
              {done && <Check size={15} strokeWidth={3} aria-hidden="true" />}
            </span>
            {label}
            <span className="sr-only">{done ? ", done" : ", still to come"}</span>
            {current && !finished && !unpaid && (
              <small className="block text-sm font-normal">Happening now</small>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}

export function OrderSummary({
  order: o,
  children,
}: {
  order: TrackedOrder;
  children?: ReactNode;
}) {
  const items = o.lines.reduce((n, l) => n + l.unitPrice * l.qty, 0);
  const pickup = o.customer.delivery === "pickup";
  const rows: [string, string][] =
    o.fee === undefined
      ? o.total === items
        ? []
        : [["Delivery and discounts", naira(o.total - items)]]
      : [
          ...(o.discount
            ? [["Discount", `−${naira(o.discount)}`] as [string, string]]
            : []),
          [pickup ? "Pickup" : "Delivery", o.fee ? naira(o.fee) : "Free"],
        ];

  return (
    <div className="min-w-0 drop-shadow-[0_3px_6px_rgba(57,36,45,0.14)]">
      <aside
        aria-label="Your order"
        className={`${card} receipt-edge shadow-none`}
      >
        <h2 className="text-[28px]">Your order</h2>
        {o.day && (
          <p className="mt-1.5 font-bold">
            {pickup ? "Pickup" : "Delivery"} on {shortDate(o.day)}
          </p>
        )}
        <div className="mt-3.5 tabular-nums *:flex *:justify-between *:gap-4 *:py-1.5">
          {o.lines.map((l) => (
            <p key={l.key}>
              <span className="min-w-0 wrap-anywhere">
                {l.qty} × {l.name}
                {l.options && (
                  <small className="block text-sm">{l.options}</small>
                )}
              </span>
              <span>{naira(l.unitPrice * l.qty)}</span>
            </p>
          ))}
          {rows.map(([label, amount], i) => (
            <p
              key={label}
              className={i ? "" : "mt-2 border-t border-cocoa/12 pt-3!"}
            >
              <span>{label}</span>
              <span>{amount}</span>
            </p>
          ))}
          <p className="mt-2.5 border-t-2 border-cocoa pt-3.5! text-[22px] font-extrabold">
            <span>{o.paid ? "Total paid" : "Total"}</span>
            <span className="text-berry">{naira(o.total)}</span>
          </p>
        </div>
        {children}
      </aside>
    </div>
  );
}

/** One order, for the tracking page and the account pages. */
export function OrderView({ number }: { number: string }) {
  const order = useOrder(number);
  if (!order.data) return <NoOrder number={number} order={order} />;
  return (
    <div className="grid gap-3.5">
      <section className={card}>
        <p className="wrap-anywhere">{order.data.number}</p>
        <h2 className="mt-1.5 text-4xl">{progress(order.data).title}</h2>
        <OrderSteps order={order.data} />
      </section>
      <OrderSummary order={order.data} />
    </div>
  );
}
