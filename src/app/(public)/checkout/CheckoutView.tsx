"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { checkDiscount, getCheckoutConfig, placeOrder } from "@/lib/orders";
import { naira, totals } from "@/lib/pricing";
import { checkoutSchema, type CheckoutForm } from "@/lib/schema";
import { useCart, useCartReady } from "@/stores/cart.store";
import { card, input, PageHead } from "@/components/ui";

export function CheckoutView() {
  const ready = useCartReady();
  const lines = useCart((s) => s.lines);
  const clear = useCart((s) => s.clear);
  const router = useRouter();
  const [code, setCode] = useState("");
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      delivery: "standard",
      name: "",
      phone: "",
      email: "",
      address: "",
      city: "",
      note: "",
    },
  });

  const method = useWatch({ control, name: "delivery" });
  const config = useQuery({
    queryKey: ["checkout-config"],
    queryFn: getCheckoutConfig,
  });
  const discount = useMutation({
    mutationFn: checkDiscount,
    onError: (e) => toast.error(e.message),
  });
  const order = useMutation({
    mutationFn: (form: CheckoutForm) => placeOrder(form, lines, discount.data),
    onSuccess: (o) => {
      if (o.paymentUrl) window.location.assign(o.paymentUrl);
      else router.push(`/order/${o.number}`);
      clear();
    },
    onError: (e) => toast.error(e.message),
  });

  if (!ready || config.isPending) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 text-center sm:px-6">
        <p className="text-sm font-bold text-cocoa/60">Loading checkout…</p>
      </div>
    );
  }

  if (config.isError) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center sm:px-6">
        <div className={`${card} space-y-4`}>
          <p className="font-bold">Delivery options didn’t load.</p>
          <button
            type="button"
            className="btn bg-cocoa text-white"
            onClick={() => config.refetch()}
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!lines.length && !order.isSuccess) {
    return (
      <>
        <PageHead
          title="Checkout"
          sub="A few details and you’re done."
          tone="bg-cocoa text-white"
        />
        <div className="mx-auto max-w-xl px-4 py-12 text-center sm:px-6">
          <div className={`${card} space-y-4 py-10`}>
            <h2 className="text-3xl sm:text-4xl">Nothing to check out</h2>
            <p className="text-sm text-cocoa/70">
              Your bag is currently empty.
            </p>
            <Link
              href="/shop"
              className="btn bg-pink text-white hover:bg-pink/90"
            >
              Start shopping
            </Link>
          </div>
        </div>
      </>
    );
  }

  const delivery = config.data.delivery.find((d) => d.id === method);
  const t = totals(lines, delivery, discount.data);

  const field = (
    name: keyof CheckoutForm,
    label: string,
    type = "text",
    autoComplete = "",
    placeholder = "",
  ) => (
    <label className="block space-y-1 text-sm font-bold">
      <span>{label}</span>
      <input
        {...register(name)}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-invalid={!!errors[name]}
        className={input}
      />
      {errors[name]?.message && (
        <span role="alert" className="block text-xs font-semibold text-pink">
          {errors[name]?.message}
        </span>
      )}
    </label>
  );

  const row = (a: string, b: string) => (
    <p className="flex justify-between gap-3 text-sm">
      <span className="text-cocoa/75">{a}</span>
      <b>{b}</b>
    </p>
  );

  return (
    <>
      <PageHead
        title="Checkout"
        sub="A few details and you’re done."
        tone="bg-cocoa text-white"
      />
      <form
        noValidate
        onSubmit={handleSubmit((v) => order.mutate(v))}
        className="mx-auto grid max-w-5xl items-start gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_23rem]"
      >
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <Link
              href="/cart"
              className="text-sm font-bold text-cocoa/70 underline underline-offset-4 hover:text-cocoa"
            >
              ← Back to bag
            </Link>
          </div>

          <section className={`${card} space-y-4`}>
            <h2 className="text-2xl sm:text-3xl">1. Your details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                {field("name", "Full name", "text", "name", "Adaeze Okafor")}
              </div>
              {field("phone", "Phone number", "tel", "tel", "0801 234 5678")}
              {field(
                "email",
                "Email address",
                "email",
                "email",
                "you@example.com",
              )}
            </div>
          </section>

          <section className={`${card} space-y-3`}>
            <h2 className="text-2xl sm:text-3xl">2. Delivery or pickup</h2>
            <div className="space-y-2.5">
              {config.data.delivery.map((d) => (
                <label
                  key={d.id}
                  className="flex min-h-16 cursor-pointer items-center gap-3.5 rounded-2xl border-2 border-cocoa/10 bg-white px-4 py-3 transition-colors has-checked:border-cocoa has-checked:bg-[#FFE7A3]/60"
                >
                  <input
                    type="radio"
                    value={d.id}
                    {...register("delivery")}
                    className="accent-cocoa"
                  />
                  <span className="flex-1">
                    <b className="block text-sm">{d.label}</b>
                    <small className="text-xs text-cocoa/65">{d.eta}</small>
                  </span>
                  <b className="font-display text-lg">
                    {d.fee ? naira(d.fee) : "Free"}
                  </b>
                </label>
              ))}
            </div>
          </section>

          {method !== "pickup" && (
            <section className={`${card} space-y-4`}>
              <h2 className="text-2xl sm:text-3xl">3. Delivery address</h2>
              {field(
                "address",
                "Street address",
                "text",
                "street-address",
                "14 Admiralty Way",
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                {field(
                  "city",
                  "Area or city",
                  "text",
                  "address-level2",
                  "Lekki Phase 1, Lagos",
                )}
                {field(
                  "note",
                  "Landmark or note (optional)",
                  "text",
                  "",
                  "Call at the gate",
                )}
              </div>
            </section>
          )}
        </div>

        <div className="drop-shadow-[0_3px_6px_rgba(57,36,45,0.14)] lg:sticky lg:top-24">
          <aside
            className={`${card} receipt-edge space-y-4 shadow-none rounded-b-none`}
          >
            <h2 className="text-2xl sm:text-3xl">Your order</h2>

            <div className="space-y-2 border-b border-cocoa/10 pb-3">
              {lines.map((l) => (
                <div key={l.key}>
                  {row(`${l.qty} × ${l.name}`, naira(l.qty * l.unitPrice))}
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                aria-label="Discount code"
                placeholder="Discount code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className={input}
              />
              <button
                type="button"
                disabled={!code || discount.isPending}
                onClick={() => discount.mutate(code)}
                className="btn shrink-0 bg-mango text-cocoa hover:bg-mango/90"
              >
                Apply
              </button>
            </div>

            {discount.data && t.off === 0 && (
              <p className="rounded-xl bg-stone px-3 py-2 text-xs font-medium text-cocoa/75">
                {discount.data.code} needs a subtotal of{" "}
                {naira(discount.data.minimum)}.
              </p>
            )}

            <div className="space-y-1.5 border-t border-cocoa/10 pt-3">
              {row("Subtotal", naira(t.sub))}
              {t.off > 0 && row("Discount", `−${naira(t.off)}`)}
              {row("Delivery", t.fee ? naira(t.fee) : "Free")}
            </div>

            <p className="flex items-baseline justify-between border-t-2 border-cocoa pt-3 font-display text-3xl">
              <span>Total</span>
              <span className="text-pink">{naira(t.total)}</span>
            </p>

            <button
              disabled={order.isPending}
              className="btn btn-lg w-full bg-pink text-white hover:bg-pink/90"
            >
              {order.isPending ? "Placing order…" : "Place order"}
            </button>

            <p className="text-center text-xs text-cocoa/60">
              Encrypted checkout · Instant order confirmation
            </p>
          </aside>
        </div>
      </form>
    </>
  );
}
