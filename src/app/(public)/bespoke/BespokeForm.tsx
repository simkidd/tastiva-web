"use client";
import Image from "next/image";
import Link from "next/link";
import {
  useLayoutEffect,
  useRef,
  useState,
  type SubmitEvent,
} from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Field, field } from "@/components/Field";
import { useShopRules } from "@/hooks/useShopRules";
import { sendEnquiry } from "@/lib/enquiries";
import { hoursOn } from "@/lib/shop-rules";
import css from "./bespoke.module.css";
import { PhotoBox } from "./PhotoBox";

const kinds = [
  {
    name: "Custom cake",
    photo: "birthday-cake",
    tint: "#ffdcc4",
    hint: "Flavours, colours, the message on top, allergies, delivery area",
  },
  {
    name: "Office lunch",
    photo: "jollof-chicken",
    tint: "#ffe69b",
    hint: "Dishes, drinks, allergies, delivery area",
  },
  {
    name: "Party platter",
    photo: "grilled-suya-wrap",
    tint: "#ffe69b",
    hint: "Food you like, the theme, allergies, delivery area",
  },
  {
    name: "Gift hamper",
    photo: "chin-chin-jar",
    tint: "#ffd0e0",
    hint: "Who it is for, treats they love, delivery area",
  },
] as const;
const budgets = [
  "₦25,000 – ₦50,000",
  "₦50,000 – ₦150,000",
  "₦150,000 – ₦350,000",
  "₦350,000+",
] as const;

type Values = {
  kind: (typeof kinds)[number]["name"];
  people: number;
  eventDate: string;
  budget: (typeof budgets)[number];
  details: string;
  name: string;
  phone: string;
  email: string;
};
const empty: Values = {
  kind: "Custom cake",
  people: 25,
  eventDate: "",
  budget: "₦50,000 – ₦150,000",
  details: "",
  name: "",
  phone: "",
  email: "",
};

// What each step must have right before the next one opens.
const steps: (keyof Values)[][] = [
  ["kind"],
  ["people", "eventDate", "budget"],
  ["details"],
  ["name", "phone", "email"],
];
const LAST = steps.length - 1;

/** A date in this time zone, such as "2027-01-31". */
const dayFromNow = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("-");
};
const shortDate = (date: string) =>
  date &&
  new Date(`${date}T12:00`).toLocaleDateString("en-NG", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

function Ticket({
  values: v,
  started,
  sent,
}: {
  values: Values;
  started: boolean;
  sent: boolean;
}) {
  const kind = kinds.find((k) => k.name === v.kind) ?? kinds[0];
  const rows = [
    ["For", started && `${v.people} people`],
    ["Needed", shortDate(v.eventDate)],
    ["Budget", started && v.budget],
    ["Quote to", v.name.trim()],
  ] as const;

  return (
    <aside
      aria-label="Your order so far"
      className={`relative drop-shadow-[0_10px_18px_rgb(57_36_45/0.16)] lg:sticky lg:top-32 ${sent ? css.nudge : ""}`}
    >
      <div className="ticket-top-cut overflow-hidden rounded-t-3xl bg-white">
        <div
          className="relative h-[150px] overflow-hidden md:h-[210px]"
          style={{ background: kind.tint }}
        >
          <Image
            key={kind.photo}
            src={`/images/products/${kind.photo}-1.jpg`}
            alt=""
            fill
            sizes="(max-width:1023px) 100vw, 340px"
            loading="eager"
            className={`object-cover object-[50%_36%] ${css.wipe}`}
          />
        </div>
        <h2 key={kind.name} className={`px-5 pt-4 pb-4.5 text-[28px] ${css.rise}`}>
          {kind.name}
        </h2>
      </div>
      <dl className="ticket-bottom-cut rounded-b-3xl border-t-2 border-dashed border-cocoa/25 bg-white px-5 pt-2 pb-4.5 text-[15px]">
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="flex justify-between gap-3.5 border-b border-cocoa/12 py-2.5 last:border-0"
          >
            <dt>{label}</dt>
            <dd className="min-w-0 text-right font-bold wrap-anywhere">
              {value ? (
                <span key={value} className={`inline-block ${css.slide}`}>
                  {value}
                </span>
              ) : (
                "–"
              )}
            </dd>
          </div>
        ))}
      </dl>
      {sent && (
        <span aria-hidden="true" className={css.stamp}>
          Sent
        </span>
      )}
    </aside>
  );
}

/** Bespoke request, one question at a time, with a ticket that fills in beside it. */
export function BespokeForm() {
  const { rules } = useShopRules();
  const cakeDays = Math.ceil(rules.cakeHours / 24);
  const cakeNote = `Custom cakes need ${rules.cakeHours} ${rules.cakeHours === 1 ? "hour" : "hours"}.`;
  const [step, setStep] = useState(0);
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const leaving = useRef<{ pane: HTMLElement; height: number; way: number }>(
    null,
  );
  const {
    register,
    handleSubmit,
    trigger,
    clearErrors,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ defaultValues: empty });
  const values = watch();
  const kind = kinds.find((k) => k.name === values.kind) ?? kinds[0];
  const isCake = values.kind === "Custom cake";
  const screen = sent ? "sent" : step;

  /** Keeps a copy of this step to slide away while the next one comes in. */
  const leave = (way: number) => {
    const pane = view.current?.firstElementChild;
    if (!pane) return;
    const copy = pane.cloneNode(true) as HTMLElement;
    leaving.current = { pane: copy, height: pane.clientHeight, way };
  };
  const go = (way: 1 | -1) => {
    setFailed("");
    leave(way);
    setStep(step + way);
  };

  useLayoutEffect(() => {
    const from = leaving.current;
    const box = view.current;
    const pane = box?.firstElementChild;
    leaving.current = null;
    if (!from || !box || !pane) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!still) {
      const ease = "cubic-bezier(.2,.8,.2,1)";
      box.animate(
        [{ height: `${from.height}px` }, { height: `${pane.clientHeight}px` }],
        { duration: 420, easing: ease },
      );
      const old = from.pane;
      old.inert = true;
      old.setAttribute("aria-hidden", "true");
      old.style.cssText = "position:absolute;inset:0 0 auto";
      for (const el of old.querySelectorAll("[id],[name],[role=alert]"))
        for (const name of ["id", "name", "role"]) el.removeAttribute(name);
      box.append(old);
      old
        .animate(
          [
            { opacity: 1 },
            { opacity: 0, transform: `translateX(${-70 * from.way}px)` },
          ],
          { duration: 220, easing: "ease-in", fill: "forwards" },
        )
        .finished.finally(() => old.remove());
      [...pane.children].forEach((el, i) =>
        el.animate(
          [
            { opacity: 0, transform: `translateX(${90 * from.way}px)` },
            { opacity: 1, transform: "none" },
          ],
          {
            delay: 120 + i * 70,
            duration: 520,
            easing: ease,
            fill: "backwards",
          },
        ),
      );
    }

    pane.querySelector("h2")?.focus({ preventScroll: true });
    const top = form.current?.getBoundingClientRect().top ?? 0;
    if (top < 60 || top > innerHeight * 0.6)
      scrollTo({
        top: scrollY + top - (innerWidth < 1024 ? 16 : 130),
        behavior: still ? "instant" : "smooth",
      });
  }, [screen]);

  const sendWith = async (v: Values, photo: File | null) => {
    setFailed("");
    try {
      await sendEnquiry(
        {
          kind: "BESPOKE",
          topic: v.kind,
          servings: `${v.people} people`,
          eventDate: v.eventDate,
          budget: v.budget,
          message: v.details.trim(),
          name: v.name.trim(),
          phone: v.phone.trim(),
          email: v.email.trim(),
        },
        photo,
      );
    } catch (e) {
      setFailed((e as Error).message);
      return;
    }
    leave(1);
    setSent(true);
  };
  const send = handleSubmit((v) => sendWith(v, photo));
  const sendWithoutPhoto = handleSubmit((v) => {
    setPhoto(null);
    return sendWith(v, null);
  });

  const submit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step === LAST) await send(e);
    else if (await trigger(steps[step], { shouldFocus: true })) go(1);
  };

  const startAgain = () => {
    leave(-1);
    reset(empty);
    setPhoto(null);
    setStep(0);
    setSent(false);
  };

  const heading = "text-[34px] outline-none md:text-[46px]";

  return (
    <div className="grid items-start gap-4.5 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8.5">
      <form
        ref={form}
        noValidate
        onSubmit={submit}
        onChange={(e) =>
          clearErrors(
            (e.target as unknown as HTMLInputElement).name as keyof Values,
          )
        }
        className="overflow-clip rounded-3xl border border-[#ECE8EA] bg-white px-4 pt-4.5 pb-5 md:rounded-[28px] md:px-7.5 md:pt-6.5 md:pb-7"
      >
        <div ref={view} className="relative">
          <div key={screen}>
            {sent ? (
              <>
                <h2 tabIndex={-1} className={`${heading} wrap-anywhere`}>
                  We’re on it, {values.name.trim().split(" ")[0]}
                </h2>
                <p className="mt-2 text-lg wrap-anywhere">
                  Your quote will reach {values.email.trim()} within 24 hours.
                  We may call {values.phone.trim()} if we have a question.
                </p>
                <div className="mt-6 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={startAgain}
                    className="btn btn-lg bg-berry text-white"
                  >
                    Plan another order
                  </button>
                  <Link
                    href="/shop"
                    className="btn btn-lg border border-cocoa/15 bg-white hover:bg-stone"
                  >
                    See the menu
                  </Link>
                </div>
              </>
            ) : step === 0 ? (
              <>
                <h2 tabIndex={-1} className={heading} id="bespoke-kind">
                  What are we making?
                </h2>
                <div
                  role="radiogroup"
                  aria-labelledby="bespoke-kind"
                  className="mt-5 grid grid-cols-2 gap-2.5 md:grid-cols-4 md:gap-3"
                >
                  {kinds.map((k) => (
                    <label
                      key={k.name}
                      className={css.kind}
                      style={{ background: k.tint }}
                    >
                      <input
                        {...register("kind")}
                        type="radio"
                        value={k.name}
                        className="absolute opacity-0"
                      />
                      <Image
                        src={`/images/products/${k.photo}-1.jpg`}
                        alt=""
                        width={400}
                        height={400}
                        sizes="(max-width:767px) 50vw, 190px"
                        loading="eager"
                        className="h-[118px] w-full object-cover md:h-[190px]"
                      />
                      <span className="block px-3 pt-2.5 pb-3 leading-tight font-bold">
                        {k.name}
                      </span>
                    </label>
                  ))}
                </div>
              </>
            ) : step === 1 ? (
              <>
                <h2 tabIndex={-1} className={heading}>
                  How many, and when?
                </h2>
                <label className="mt-4.5 grid grid-cols-[96px_1fr] items-center gap-3 md:grid-cols-[150px_1fr] md:gap-5">
                  <span
                    aria-hidden="true"
                    className="font-display text-[62px] leading-none font-bold text-berry tabular-nums [font-stretch:75%] md:text-[88px]"
                  >
                    {values.people}
                  </span>
                  <span className="text-[15px] font-bold">
                    People to feed
                    <input
                      {...register("people", { valueAsNumber: true })}
                      type="range"
                      min={5}
                      max={200}
                      step={5}
                      className="block h-11 w-full cursor-pointer accent-berry"
                    />
                  </span>
                </label>
                <div className="mt-4 grid gap-4 md:grid-cols-[220px_1fr] md:gap-5.5">
                  <Field
                    label="Date needed"
                    error={errors.eventDate?.message}
                    note={isCake ? cakeNote : undefined}
                  >
                    {(a11y) => (
                      <input
                        {...register("eventDate", {
                          validate: (date, { kind }) => {
                            if (!date) return "Pick the date you need it.";
                            if (
                              kind === "Custom cake" &&
                              date < dayFromNow(cakeDays)
                            )
                              return `${cakeNote} Pick a later date.`;
                            if (date < dayFromNow(0))
                              return "Pick today or a later date.";
                            return (
                              !!hoursOn(rules, date) ||
                              "We are closed that day. Pick another date."
                            );
                          },
                        })}
                        {...a11y}
                        type="date"
                        min={dayFromNow(isCake ? cakeDays : 0)}
                        className={field}
                      />
                    )}
                  </Field>
                  <fieldset>
                    <legend className="text-[15px] font-bold">Budget</legend>
                    <div className="mt-1.5 grid grid-cols-2 gap-2">
                      {budgets.map((b) => (
                        <label key={b} className={css.budget}>
                          <input
                            {...register("budget")}
                            type="radio"
                            value={b}
                            className="absolute opacity-0"
                          />
                          {b}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </div>
              </>
            ) : step === 2 ? (
              <>
                <h2 tabIndex={-1} className={heading}>
                  Tell us what you like
                </h2>
                <div className="mt-4.5">
                  <Field
                    label="What should we know?"
                    error={errors.details?.message}
                  >
                    {(a11y) => (
                      <textarea
                        {...register("details", {
                          validate: (v) =>
                            v.trim().length >= 12 ||
                            "Tell us a little more, even one sentence helps.",
                        })}
                        {...a11y}
                        rows={5}
                        maxLength={1500}
                        placeholder={kind.hint}
                        className={`${field} py-3`}
                      />
                    )}
                  </Field>
                  <PhotoBox photo={photo} onChange={setPhoto} />
                </div>
              </>
            ) : (
              <>
                <h2 tabIndex={-1} className={heading}>
                  Where do we send the quote?
                </h2>
                <p className="mt-2">We will reply within 24 hours.</p>
                <div className="mt-4.5">
                  <Field label="Full name" error={errors.name?.message}>
                    {(a11y) => (
                      <input
                        {...register("name", {
                          validate: (v) =>
                            v.trim().length >= 2 || "Enter your name.",
                        })}
                        {...a11y}
                        maxLength={80}
                        autoComplete="name"
                        placeholder="Adaeze Okafor"
                        className={field}
                      />
                    )}
                  </Field>
                </div>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <Field label="Phone number" error={errors.phone?.message}>
                    {(a11y) => (
                      <input
                        {...register("phone", {
                          validate: (v) =>
                            v.replace(/\D/g, "").length >= 7 ||
                            "Enter a phone number we can call.",
                        })}
                        {...a11y}
                        type="tel"
                        maxLength={30}
                        autoComplete="tel"
                        placeholder="0801 234 5678"
                        className={field}
                      />
                    )}
                  </Field>
                  <Field label="Email address" error={errors.email?.message}>
                    {(a11y) => (
                      <input
                        {...register("email", {
                          validate: (v) =>
                            z.email().safeParse(v.trim()).success ||
                            "Enter an email like you@example.com.",
                        })}
                        {...a11y}
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        className={field}
                      />
                    )}
                  </Field>
                </div>
              </>
            )}
          </div>
        </div>

        {!sent && (
          <div className={css.nav}>
            {failed && (
              <p
                role="alert"
                className="mb-3 w-full text-sm font-bold text-berry"
              >
                {failed}
                {photo && (
                  <button
                    type="button"
                    onClick={sendWithoutPhoto}
                    className="mt-1 block min-h-11 cursor-pointer text-cocoa underline underline-offset-4"
                  >
                    Send without the photo
                  </button>
                )}
              </p>
            )}
            {step > 0 && (
              <button
                type="button"
                onClick={() => go(-1)}
                disabled={isSubmitting}
                className="btn btn-lg min-h-13 border border-cocoa/15 bg-white hover:bg-stone"
              >
                Back
              </button>
            )}
            <button
              disabled={isSubmitting}
              className="btn btn-lg ml-auto min-h-13 bg-berry text-white"
            >
              {step < LAST
                ? "Next"
                : isSubmitting
                  ? "Sending…"
                  : "Send my request"}
            </button>
          </div>
        )}
      </form>
      <Ticket values={values} started={step > 0} sent={sent} />
    </div>
  );
}
