"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Field, field } from "@/components/Field";
import { useCheckoutConfig } from "@/components/FreeDelivery";
import { card, PageHead } from "@/components/ui";
import {
  getRules,
  rulesKey,
  useLagosNow,
  useShopRules,
} from "@/hooks/useShopRules";
import { API_URL } from "@/lib/api";
import { useSession, type Address } from "@/lib/auth";
import { checkDiscount, placeOrder } from "@/lib/orders";
import { naira, totals } from "@/lib/pricing";
import { checkoutSchema, type CheckoutForm } from "@/lib/schema";
import {
  choice,
  closedText,
  hasArea,
  inArea,
  lagosNow,
  orderDay,
} from "@/lib/shop-rules";
import { getStorefront } from "@/lib/storefront";
import { startPaying } from "@/lib/tracking";
import { useCart, useCartReady } from "@/stores/cart.store";

const methodOf = (id: CheckoutForm["delivery"]) =>
  id === "pickup" ? "pickup" : "delivery";

const head = <PageHead title="Checkout" art="card" slim />;

export function CheckoutView() {
  const ready = useCartReady();
  const lines = useCart((s) => s.lines);
  const clear = useCart((s) => s.clear);
  const router = useRouter();
  const client = useQueryClient();
  const { rules, ready: rulesReady } = useShopRules();
  const now = useLagosNow();
  const [code, setCode] = useState("");
  const {
    register,
    handleSubmit,
    control,
    getValues,
    setValue,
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
  const [method, street, city] = useWatch({
    control,
    name: ["delivery", "address", "city"],
  });
  const addresses = useSession((s) => s.addresses);

  // Fill in what we know about someone signed in, never over what they have typed.
  useEffect(() => {
    void Promise.all([
      useSession.persist.rehydrate(),
      client.fetchQuery({ queryKey: rulesKey, queryFn: getRules }),
    ]).then(([, { areas }]) => {
      const { user, addresses } = useSession.getState();
      if (!user) return;
      if (!getValues("name")) setValue("name", user.name);
      if (!getValues("email")) setValue("email", user.email);
      const first = addresses[0];
      if (first && !getValues("address") && !getValues("city")) {
        const { street, area } = inArea(first, areas);
        setValue("address", street);
        setValue("city", area);
      }
    });
  }, [client, getValues, setValue]);
  const sendTo = (a: Address) => {
    const { street, area } = inArea(a, rules.areas);
    setValue("address", street, { shouldValidate: true });
    setValue("city", area, { shouldValidate: true });
  };
  const config = useCheckoutConfig();
  const offered = config.data?.delivery;
  const day = now && orderDay(rules, now, methodOf(method));

  // Delivery can close while pickup is still open. Move to something that can be ordered.
  useEffect(() => {
    if (!now || !rulesReady || !offered) return;
    const open = offered.filter((d) => orderDay(rules, now, methodOf(d.id)));
    if (open.length && !open.some((d) => d.id === method))
      setValue("delivery", open[0].id);
  }, [now, rules, rulesReady, offered, method, setValue]);

  const storefront = useQuery({
    queryKey: ["storefront"],
    queryFn: getStorefront,
    staleTime: 5 * 60_000,
  });
  const discount = useMutation({ mutationFn: checkDiscount });
  const order = useMutation({
    mutationFn: async (form: CheckoutForm) => {
      // The page can have been open for hours, so look at the rules again.
      const latest = await getRules();
      client.setQueryData(rulesKey, latest);
      const method = methodOf(form.delivery);
      if (!day || orderDay(latest, lagosNow(), method) !== day)
        throw new Error(
          "The day for this order has just changed. Check it, then place your order again.",
        );
      if (method === "delivery" && !hasArea(latest.areas, form.city))
        throw new Error(
          `We don’t deliver to ${form.city} now. Choose another area.`,
        );
      return placeOrder(form, lines, discount.data, day);
    },
    onSuccess: (o) => {
      if (o.paymentUrl) {
        // The bag is emptied once the payment goes through, so a failed one can be retried.
        startPaying(o.number);
        window.location.assign(o.paymentUrl);
        return;
      }
      router.push(`/order/${o.number}`);
      clear();
    },
  });

  const notice = (title: string, text: string, action: React.ReactNode) => (
    <>
      {head}
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
        <div role="status" className={`${card} py-14 text-center`}>
          <h2 className="text-4xl">{title}</h2>
          <p className="mt-2.5 mb-5">{text}</p>
          {action}
        </div>
      </div>
    </>
  );

  if (order.isSuccess)
    return notice(
      "Order received",
      order.data.paymentUrl
        ? "Taking you to Paystack to pay…"
        : "Opening your order…",
      <a
        href={order.data.paymentUrl ?? `/order/${order.data.number}`}
        className="btn bg-cocoa text-white"
      >
        {order.data.paymentUrl ? "Go to payment" : "See your order"}
      </a>,
    );
  if (!ready || !now || !rulesReady || config.isPending)
    return (
      <>
        {head}
        <p className="py-16 text-center font-bold">Loading checkout…</p>
      </>
    );
  if (config.isError)
    return notice(
      "Something went wrong",
      "The delivery options didn’t load.",
      <button
        type="button"
        className="btn bg-cocoa text-white"
        onClick={() => config.refetch()}
      >
        Try again
      </button>,
    );
  if (!lines.length)
    return notice(
      "Nothing to check out",
      "Your bag is empty.",
      <Link href="/shop" className="btn bg-berry text-white">
        See the menu
      </Link>,
    );

  const delivery = config.data.delivery.find((d) => d.id === method);
  const t = totals(lines, delivery, discount.data);
  const applyCode = () => {
    if (code.trim() && !discount.isPending) discount.mutate(code.trim());
  };
  const codeMessage = discount.isError
    ? discount.error.message
    : discount.data && t.off === 0
      ? `${discount.data.code} needs a subtotal of ${naira(discount.data.minimum)}.`
      : undefined;

  const text = (
    name: keyof CheckoutForm,
    label: string,
    props: React.ComponentProps<"input">,
    note?: string,
  ) => (
    <Field label={label} error={errors[name]?.message} note={note}>
      {(a11y) => (
        <input {...register(name)} {...props} {...a11y} className={field} />
      )}
    </Field>
  );
  const totalRows =
    "mt-3.5 tabular-nums *:flex *:justify-between *:gap-4 *:py-1.5";

  return (
    <>
      {head}
      <form
        noValidate
        onSubmit={handleSubmit((v) => order.mutate(v))}
        className="mx-auto grid max-w-6xl items-start gap-5 px-4 pt-3 pb-16 md:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8"
      >
        <div className="grid min-w-0 gap-3.5">
          <Link
            href="/cart"
            className="inline-flex min-h-11 items-center justify-self-start font-bold underline underline-offset-4"
          >
            Back to bag
          </Link>

          <fieldset className={`${card} min-w-0`}>
            <legend className="sr-only">Delivery or pickup</legend>
            <h2 className="text-[28px]">How would you like it?</h2>
            <div className="mt-4 grid gap-2">
              {config.data.delivery.map((d) => {
                const fee = totals(lines, d, discount.data).fee;
                const { day, text } = choice(rules, now, methodOf(d.id));
                return (
                  <label
                    key={d.id}
                    className="flex min-h-15.5 cursor-pointer items-center gap-3.5 rounded-2xl border-2 border-cocoa/12 px-4 py-2.5 has-checked:border-cocoa has-checked:bg-[#FFF3CD] has-disabled:cursor-default has-disabled:border-cocoa/12 has-disabled:bg-stone has-disabled:text-cocoa/70"
                  >
                    <input
                      type="radio"
                      value={d.id}
                      {...register("delivery")}
                      disabled={!day}
                      className="size-5 shrink-0 accent-cocoa"
                    />
                    <span className="min-w-0 flex-1">
                      <b className="block">{d.label}</b>
                      <small className="block text-sm wrap-anywhere">
                        {d.id !== "pickup" && day === now.date ? d.eta : text}
                        {d.id === "pickup" && storefront.data && (
                          <span className="block">
                            {storefront.data.settings.address}
                          </span>
                        )}
                      </small>
                    </span>
                    <b className="tabular-nums">{fee ? naira(fee) : "Free"}</b>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {method !== "pickup" && (
            <section className={`${card} min-w-0`}>
              <h2 className="text-[28px]">Where to?</h2>
              {addresses.length > 1 && (
                <div
                  role="group"
                  aria-label="Your saved addresses"
                  className="mt-3.5 flex flex-wrap gap-2"
                >
                  {addresses.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      aria-pressed={
                        inArea(a, rules.areas).street === street &&
                        inArea(a, rules.areas).area === city
                      }
                      onClick={() => sendTo(a)}
                      className="min-h-11 max-w-full cursor-pointer truncate rounded-full border border-cocoa/12 px-4 font-bold hover:bg-stone aria-pressed:border-cocoa aria-pressed:bg-cocoa aria-pressed:text-white"
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
              )}
              <div className="mt-4.5 grid gap-4">
                {text("address", "Street address", {
                  autoComplete: "street-address",
                  placeholder: "14 Admiralty Way",
                  maxLength: 200,
                })}
                <Field
                  label="Area"
                  error={errors.city?.message}
                  note="Not on the list? Contact us before you order."
                >
                  {(a11y) => (
                    <select {...register("city")} {...a11y} className={field}>
                      <option value="">Choose your area</option>
                      {rules.areas.map((a) => (
                        <option key={a}>{a}</option>
                      ))}
                    </select>
                  )}
                </Field>
              </div>
            </section>
          )}

          <section className={card}>
            <h2 className="text-[28px]">Who is it for?</h2>
            <div className="mt-4.5 grid gap-4">
              {text("name", "Full name", {
                autoComplete: "name",
                placeholder: "Adaeze Okafor",
                maxLength: 80,
              })}
              <div className="grid items-start gap-4 sm:grid-cols-2">
                {text("phone", "Phone number", {
                  type: "tel",
                  autoComplete: "tel",
                  placeholder: "0801 234 5678",
                })}
                {text("email", "Email address", {
                  type: "email",
                  autoComplete: "email",
                  placeholder: "you@example.com",
                })}
              </div>
              {text(
                "note",
                "Order note (optional)",
                { maxLength: 200 },
                method === "pickup"
                  ? "Tell us about any food allergy."
                  : "Tell us about any food allergy, or a landmark near you.",
              )}
            </div>
          </section>
        </div>

        <div className="min-w-0 drop-shadow-[0_3px_6px_rgba(57,36,45,0.14)] lg:sticky lg:top-[calc(var(--header)+1rem)]">
          <aside
            aria-label="Your order"
            className={`${card} receipt-edge shadow-none`}
          >
            <h2 className="text-[28px]">Your order</h2>
            <div className={totalRows}>
              {lines.map((l) => (
                <p key={l.key}>
                  <span className="min-w-0 wrap-anywhere">
                    {l.qty} × {l.name}
                    {l.options && (
                      <small className="block text-sm">{l.options}</small>
                    )}
                  </span>
                  <span>{naira(l.qty * l.unitPrice)}</span>
                </p>
              ))}
            </div>

            <div className="mt-3.5 flex gap-2.5">
              <input
                aria-label="Discount code"
                aria-invalid={discount.isError}
                aria-describedby="code-message"
                placeholder="Discount code"
                autoCapitalize="characters"
                autoComplete="off"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== "Enter") return;
                  // Enter would otherwise place the order.
                  e.preventDefault();
                  applyCode();
                }}
                className={`${field} mt-0! min-w-0 flex-1`}
              />
              <button
                type="button"
                disabled={discount.isPending}
                onClick={applyCode}
                className="btn min-h-12 shrink-0 border border-cocoa/12 bg-white hover:bg-stone"
              >
                Apply
              </button>
            </div>
            <p
              id="code-message"
              role="status"
              className={`text-sm font-bold ${codeMessage ? "mt-2" : ""} ${discount.isError ? "text-berry" : ""}`}
            >
              {codeMessage}
            </p>

            <div className={totalRows}>
              {t.off > 0 && (
                <p>
                  <span>{discount.data?.code} discount</span>
                  <span>−{naira(t.off)}</span>
                </p>
              )}
              <p>
                <span>
                  {method === "pickup" ? "Pickup" : "Delivery"}
                  {day && (
                    <small className="block text-sm">
                      {choice(rules, now, methodOf(method)).text}
                    </small>
                  )}
                </span>
                <span>{t.fee ? naira(t.fee) : "Free"}</span>
              </p>
              <p className="mt-2.5 border-t-2 border-cocoa pt-3.5! text-[22px] font-extrabold">
                <span>Total</span>
                <span className="text-berry">{naira(t.total)}</span>
              </p>
            </div>

            {!day && (
              <p
                role="status"
                className="mt-3 rounded-xl bg-[#FFF3CD] px-3.5 py-2.5"
              >
                <b className="block">We are closed right now</b>
                {closedText(rules, now)}
              </p>
            )}
            {order.isError && (
              <p
                role="alert"
                className="mt-3 rounded-xl bg-blush px-3.5 py-2.5 font-bold"
              >
                {order.error.message}
              </p>
            )}
            <button
              disabled={order.isPending || !day}
              className="btn mt-4 min-h-13 w-full bg-berry text-base text-white tabular-nums"
            >
              {order.isPending
                ? "Placing order…"
                : `Place order, ${naira(t.total)}`}
            </button>
            {API_URL && (
              <p className="mt-2 text-sm">
                Card details are handled by Paystack.
              </p>
            )}
          </aside>
        </div>
      </form>
    </>
  );
}
