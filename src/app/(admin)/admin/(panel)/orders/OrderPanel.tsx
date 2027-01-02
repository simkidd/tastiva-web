"use client";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Mail, MapPin, Phone, StickyNote, Store } from "lucide-react";
import {
  markRefunded,
  nextStates,
  setOrderState,
  type AdminOrder,
} from "@/lib/admin";
import { naira } from "@/lib/pricing";
import { shortDate } from "@/lib/shop-rules";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { SidePanel } from "@/components/admin/SidePanel";
import { OrderStatus, RefundDue, stateLabel } from "./OrderStatus";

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
  const [refunding, setRefunding] = useState(false);
  const client = useQueryClient();
  const move = useMutation({
    mutationFn: (status: string) => setOrderState(o.number, status),
    // Waits for the fresh list, so the old buttons can't be pressed twice.
    onSettled: () => client.invalidateQueries({ queryKey: ["admin-orders"] }),
  });

  const refund = useMutation({
    mutationFn: () => markRefunded(o.number),
    onSettled: () => client.invalidateQueries({ queryKey: ["admin-orders"] }),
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
        (next.length > 0 || o.refundDue || move.isError || move.isSuccess) && (
          <>
            {message}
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
              {o.refundDue && (
                <button
                  type="button"
                  disabled={move.isPending || refund.isPending}
                  onClick={() => setRefunding(true)}
                  className="btn flex-1 bg-cocoa whitespace-nowrap text-white hover:bg-cocoa/90"
                >
                  Mark as refunded
                </button>
              )}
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
          </>
        )
      }
    >
      {cancelling && (
        <ConfirmDialog
          title={`Cancel ${o.number}?`}
          confirm="Cancel order"
          cancel="Keep order"
          onConfirm={() => move.mutateAsync("CANCELLED")}
          onClose={() => setCancelling(false)}
        >
          The customer will be emailed, and this can’t be undone.
          {o.paid && (
            <b className="mt-2 block">
              They have already paid. Cancelling here doesn’t send their money
              back, so the order will be listed under Refund due.
            </b>
          )}
        </ConfirmDialog>
      )}
      {refunding && (
        <ConfirmDialog
          title={`Mark ${o.number} as refunded?`}
          confirm="Mark as refunded"
          cancel="Not yet"
          onConfirm={() => refund.mutateAsync()}
          onClose={() => setRefunding(false)}
        >
          Only do this once {naira(o.total)} has been sent back in Paystack.
          This just records it, and can’t be undone.
        </ConfirmDialog>
      )}
      <div className="space-y-6 text-sm">
        <div className="flex flex-wrap items-center gap-3">
          <OrderStatus state={o.state} />
          {o.refundDue && <RefundDue />}
          {o.paid !== undefined && (
            <span className="font-bold text-cocoa/70">
              {o.paid ? "Paid" : "Not paid"}
            </span>
          )}
        </div>
        {o.refundDue && (
          <p className="rounded-xl bg-blush p-3">
            <b className="block">{naira(o.total)} to refund</b>
            This order was paid and then cancelled. Send the money back in
            Paystack, then mark it here.
          </p>
        )}
        {o.refundedAt && (
          <p role="status" className="rounded-xl bg-[#DDF0C8] p-3 font-bold">
            Refunded on{" "}
            {new Date(o.refundedAt).toLocaleDateString("en-NG", {
              dateStyle: "medium",
            })}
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
              {o.day && <b> for {shortDate(o.day)}</b>}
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
