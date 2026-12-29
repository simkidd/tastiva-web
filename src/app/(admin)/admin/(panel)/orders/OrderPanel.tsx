"use client";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Mail, MapPin, Phone, StickyNote, Store } from "lucide-react";
import { nextStates, setOrderState, type AdminOrder } from "@/lib/admin";
import { naira } from "@/lib/pricing";
import { SidePanel } from "@/components/admin/SidePanel";
import { OrderStatus, stateLabel } from "./OrderStatus";

const heading = "font-sans text-sm font-bold normal-case tracking-normal";
const icon = "mt-0.5 size-4 shrink-0 text-cocoa/60";

// Pickup orders are collected, so they never go out for delivery.
const moves = (o: AdminOrder) =>
  (nextStates[o.state] ?? []).filter(
    (s) => s !== "OUT_FOR_DELIVERY" || o.customer.delivery !== "pickup",
  );

export function OrderPanel({
  order: o,
  onClose,
}: {
  order: AdminOrder;
  onClose: () => void;
}) {
  const [cancelling, setCancelling] = useState(false);
  const client = useQueryClient();
  const move = useMutation({
    mutationFn: (status: string) => setOrderState(o.number, status),
    // Waits for the fresh list, so the old buttons can't be pressed twice.
    onSettled: async () => {
      await client.invalidateQueries({ queryKey: ["admin-orders"] });
      setCancelling(false);
    },
  });

  const next = moves(o);
  const forward = next.filter((s) => s !== "CANCELLED");
  const pickup = o.customer.delivery === "pickup";
  const address = [o.customer.address, o.customer.city]
    .filter(Boolean)
    .join(", ");

  // Messages stay in the panel: a toast would sit behind it.
  const message = move.isError ? (
    <p role="alert" className="mb-3 text-sm font-bold text-pink">
      {move.error.message}
    </p>
  ) : (
    <p role="status" className={move.isSuccess ? "mb-3 text-sm font-bold" : ""}>
      {move.isSuccess && `Order is now ${stateLabel(o.state).toLowerCase()}.`}
    </p>
  );

  return (
    <SidePanel
      title={o.number}
      onClose={onClose}
      note={`Placed ${new Date(o.createdAt).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })}`}
      footer={
        (next.length > 0 || move.isError || move.isSuccess) && (
          <>
            {message}
            {cancelling && next.includes("CANCELLED") ? (
              <>
                <p className="mb-3 text-sm">
                  <b>Cancel this order?</b> This can’t be undone.
                  {o.paid &&
                    " The customer has paid, and cancelling here doesn’t send their money back."}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    autoFocus
                    disabled={move.isPending}
                    onClick={() => setCancelling(false)}
                    className="btn flex-1 border border-cocoa/15 hover:bg-stone"
                  >
                    Keep order
                  </button>
                  <button
                    type="button"
                    disabled={move.isPending}
                    onClick={() => move.mutate("CANCELLED")}
                    className="btn flex-1 bg-pink text-white hover:bg-pink/90"
                  >
                    Yes, cancel it
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-wrap gap-2">
                {forward.map((s, i) => (
                  <button
                    key={s}
                    type="button"
                    disabled={move.isPending}
                    onClick={() => move.mutate(s)}
                    className={`btn flex-1 whitespace-nowrap ${i ? "border border-cocoa/15 hover:bg-stone" : "bg-cocoa text-white hover:bg-cocoa/90"}`}
                  >
                    Mark {stateLabel(s).toLowerCase()}
                  </button>
                ))}
                {next.includes("CANCELLED") && (
                  <button
                    type="button"
                    disabled={move.isPending}
                    onClick={() => {
                      move.reset();
                      setCancelling(true);
                    }}
                    className="btn flex-1 whitespace-nowrap text-pink hover:bg-blush"
                  >
                    Cancel order
                  </button>
                )}
              </div>
            )}
          </>
        )
      }
    >
      <div className="space-y-6 text-sm">
        <div className="flex flex-wrap items-center gap-3">
          <OrderStatus state={o.state} />
          {o.paid !== undefined && (
            <span className="font-bold text-cocoa/70">
              {o.paid ? "Paid" : "Not paid"}
            </span>
          )}
        </div>
        {o.paid && o.state === "CANCELLED" && (
          <p className="rounded-xl bg-blush p-3 font-bold">
            This order was paid before it was cancelled. Check that the customer
            has been refunded.
          </p>
        )}

        <section className="space-y-2.5">
          <h3 className={heading}>{o.customer.name}</h3>
          <a
            href={`tel:${o.customer.phone}`}
            className="flex w-fit gap-2.5 hover:text-pink"
          >
            <Phone className={icon} aria-hidden />
            {o.customer.phone}
          </a>
          {o.customer.email && (
            <a
              href={`mailto:${o.customer.email}`}
              className="flex w-fit gap-2.5 break-all hover:text-pink"
            >
              <Mail className={icon} aria-hidden />
              {o.customer.email}
            </a>
          )}
          <p className="flex gap-2.5">
            {pickup ? (
              <Store className={icon} aria-hidden />
            ) : (
              <MapPin className={icon} aria-hidden />
            )}
            <span>
              {pickup
                ? "Store pickup"
                : `${stateLabel(o.customer.delivery)} delivery`}
              {!pickup && address && (
                <span className="block text-cocoa/70">{address}</span>
              )}
            </span>
          </p>
          {o.customer.note && (
            <p className="flex gap-2.5">
              <StickyNote className={icon} aria-hidden />
              <span className="min-w-0 break-words">
                <span className="sr-only">Note: </span>
                {o.customer.note}
              </span>
            </p>
          )}
        </section>

        <section>
          <h3 className={heading}>Items</h3>
          <ul className="mt-2 divide-y divide-cocoa/10 border-y border-cocoa/10">
            {o.lines.map((l) => (
              <li key={l.key} className="flex gap-3 py-3">
                <b className="w-8 shrink-0">{l.qty} ×</b>
                <span className="min-w-0 flex-1">
                  {l.name}
                  {l.options && (
                    <span className="block text-cocoa/70">{l.options}</span>
                  )}
                </span>
                <span className="tabular-nums">
                  {naira(l.unitPrice * l.qty)}
                </span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-1.5 tabular-nums">
            {o.subtotal !== undefined && (
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd>{naira(o.subtotal)}</dd>
              </div>
            )}
            {!!o.discount && (
              <div className="flex justify-between">
                <dt>Discount</dt>
                <dd>−{naira(o.discount)}</dd>
              </div>
            )}
            {o.fee !== undefined && !pickup && (
              <div className="flex justify-between">
                <dt>Delivery</dt>
                <dd>{o.fee ? naira(o.fee) : "Free"}</dd>
              </div>
            )}
            <div className="flex justify-between pt-1 text-base font-bold">
              <dt>Total</dt>
              <dd>{naira(o.total)}</dd>
            </div>
          </dl>
        </section>
      </div>
    </SidePanel>
  );
}
