"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { card, input } from "@/components/ui";
import { sendEnquiry } from "@/lib/enquiries";

const orderTypes = ["Custom cake", "Office lunch", "Party platter", "Gift hamper"] as const;
const budgets = ["₦25,000 – ₦50,000", "₦50,000 – ₦150,000", "₦150,000 – ₦350,000", "₦350,000+"] as const;

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  phone: z.string().trim().min(7, "Enter a valid phone number").max(30),
  email: z.email("Enter a valid email"),
  eventDate: z.string().trim().min(1, "Pick a target date"),
  servings: z.string().trim().min(1, "Enter estimated guests or boxes").max(80),
  details: z.string().trim().min(12, "Share a few details about what you’d like").max(1500),
});

type Values = z.infer<typeof schema>;

export function BespokeForm() {
  const [kind, setKind] = useState<(typeof orderTypes)[number]>("Custom cake");
  const [budget, setBudget] = useState<(typeof budgets)[number]>("₦50,000 – ₦150,000");
  const [submitted, setSubmitted] = useState(false);
  const [failed, setFailed] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const error = (m?: string) =>
    m ? (
      <span role="alert" className="block text-xs font-semibold text-pink">
        {m}
      </span>
    ) : null;

  if (submitted) {
    return (
      <div className={`${card} space-y-4 py-10 text-center`}>
        <span className="sticker bg-[#DDF0C8] text-leaf">Request received</span>
        <h2 className="text-3xl sm:text-4xl">We’re on it</h2>
        <p className="mx-auto max-w-md text-sm leading-relaxed text-cocoa/75">
          Thanks for your <b>{kind.toLowerCase()}</b> brief ({budget}). Our kitchen &amp; bakery coordinator will send a custom quote within 24 hours.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="btn border border-cocoa/15 bg-white text-cocoa hover:bg-stone"
        >
          Submit another request
        </button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(async ({ details, ...v }) => {
        setFailed("");
        try {
          await sendEnquiry({ kind: "BESPOKE", topic: kind, budget, message: details, ...v });
        } catch (e) {
          setFailed((e as Error).message);
          return;
        }
        setSubmitted(true);
        reset();
        toast.success("Bespoke request received! We’ll send a quote shortly.");
      })}
      className={`${card} space-y-6`}
    >
      <div>
        <h2 className="text-2xl sm:text-3xl">Request a custom quote</h2>
        <p className="mt-1 text-xs text-cocoa/65">
          Tell us what you’re celebrating or planning — we’ll tailor the menu, packaging, and delivery window.
        </p>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-bold tracking-wider text-cocoa/65 uppercase">1. What are we making?</p>
        <div className="flex flex-wrap gap-2">
          {orderTypes.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={kind === t}
              onClick={() => setKind(t)}
              className={`btn btn-sm rounded-full ${
                kind === t
                  ? "bg-pink text-white shadow-xs"
                  : "border border-cocoa/15 bg-stone text-cocoa hover:bg-cocoa/10"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-bold tracking-wider text-cocoa/65 uppercase">2. Estimated budget</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {budgets.map((b) => (
            <button
              key={b}
              type="button"
              aria-pressed={budget === b}
              onClick={() => setBudget(b)}
              className={`min-h-11 rounded-xl border px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                budget === b
                  ? "border-cocoa bg-mango/35 text-cocoa"
                  : "border-cocoa/15 bg-white text-cocoa/75 hover:bg-stone"
              }`}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1 text-sm font-bold">
          <span>Target date</span>
          <input {...register("eventDate")} type="date" className={input} />
          {error(errors.eventDate?.message)}
        </label>
        <label className="block space-y-1 text-sm font-bold">
          <span>Guests or boxes</span>
          <input {...register("servings")} placeholder="e.g. 25 guests or 15 boxes" className={input} />
          {error(errors.servings?.message)}
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block space-y-1 text-sm font-bold">
          <span>Full name</span>
          <input {...register("name")} autoComplete="name" placeholder="Adaeze Okafor" className={input} />
          {error(errors.name?.message)}
        </label>
        <label className="block space-y-1 text-sm font-bold">
          <span>Phone</span>
          <input {...register("phone")} type="tel" autoComplete="tel" placeholder="0801 234 5678" className={input} />
          {error(errors.phone?.message)}
        </label>
        <label className="block space-y-1 text-sm font-bold">
          <span>Email</span>
          <input {...register("email")} type="email" autoComplete="email" placeholder="you@example.com" className={input} />
          {error(errors.email?.message)}
        </label>
      </div>

      <label className="block space-y-1 text-sm font-bold">
        <span>Flavour, menu, inscription &amp; delivery details</span>
        <textarea
          {...register("details")}
          rows={5}
          placeholder="Tell us your preferred flavours, cake inscription, dietary notes, or delivery area in Lagos…"
          className={`${input} py-3`}
        />
        {error(errors.details?.message)}
      </label>

      {failed && (
        <p role="alert" className="text-sm font-semibold text-pink">
          {failed}
        </p>
      )}

      <button disabled={isSubmitting} className="btn btn-lg w-full bg-cocoa text-white hover:bg-pink">
        {isSubmitting ? "Sending…" : "Request bespoke quote →"}
      </button>
    </form>
  );
}
