"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { card, input } from "@/components/ui";
import { sendEnquiry } from "@/lib/enquiries";

const topics = [
  "Order help",
  "Bulk / party order",
  "Feedback",
  "Partnership",
] as const;

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.email("Enter a valid email"),
  message: z.string().trim().min(10, "Write at least 10 characters").max(1000),
});

export function ContactForm() {
  const [topic, setTopic] = useState<(typeof topics)[number]>("Order help");
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });

  const error = (m?: string) =>
    m ? (
      <span role="alert" className="block text-xs font-semibold text-pink">
        {m}
      </span>
    ) : null;

  if (sent) {
    return (
      <div className={`${card} space-y-4 py-10 text-center`}>
        <span className="sticker bg-[#DDF0C8] text-leaf">Sent</span>
        <h2 className="text-3xl sm:text-4xl">We got your message</h2>
        <p className="mx-auto max-w-md text-sm leading-relaxed text-cocoa/75">
          Thanks for reaching out about <b>{topic.toLowerCase()}</b>. Our
          counter team replies within a few hours during opening hours.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="btn border border-cocoa/15 bg-white text-cocoa hover:bg-stone"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(async (v) => {
        setFailed("");
        try {
          await sendEnquiry({ kind: "CONTACT", topic, ...v });
        } catch (e) {
          setFailed((e as Error).message);
          return;
        }
        setSent(true);
        reset();
        toast.success("Message received! We’ll reply shortly.");
      })}
      className={`${card} space-y-5`}
    >
      <div>
        <h2 className="text-2xl sm:text-3xl">Send us a note</h2>
        <p className="mt-1 text-xs text-cocoa/65">
          Pick a topic so it reaches the right team faster.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {topics.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={topic === t}
            onClick={() => setTopic(t)}
            className={`btn btn-sm rounded-full ${
              topic === t
                ? "bg-mango text-cocoa ring-2 ring-cocoa/20"
                : "border border-cocoa/15 bg-stone text-cocoa hover:bg-cocoa/10"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1 text-sm font-bold">
          <span>Your name</span>
          <input
            {...register("name")}
            autoComplete="name"
            placeholder="Adaeze Okafor"
            className={input}
          />
          {error(errors.name?.message)}
        </label>
        <label className="block space-y-1 text-sm font-bold">
          <span>Email address</span>
          <input
            {...register("email")}
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className={input}
          />
          {error(errors.email?.message)}
        </label>
      </div>

      <label className="block space-y-1 text-sm font-bold">
        <span>Message</span>
        <textarea
          {...register("message")}
          rows={5}
          placeholder="Tell us about your order, event date, or question…"
          className={`${input} py-3`}
        />
        {error(errors.message?.message)}
      </label>

      {failed && (
        <p role="alert" className="text-sm font-semibold text-pink">
          {failed}
        </p>
      )}

      <button
        disabled={isSubmitting}
        className="btn btn-lg w-full bg-pink text-white hover:bg-pink/90"
      >
        {isSubmitting ? "Sending…" : "Send message →"}
      </button>
    </form>
  );
}
