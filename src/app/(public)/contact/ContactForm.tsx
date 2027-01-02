"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Field, field } from "@/components/Field";
import { card } from "@/components/ui";
import { sendEnquiry } from "@/lib/enquiries";
import { useHydrated } from "@/lib/use-hydrated";

const topics = ["Order help", "Bulk / party order", "Feedback", "Partnership"];

const schema = z.object({
  topic: z.string(),
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.email("Enter a valid email"),
  message: z
    .string()
    .trim()
    .min(10, "Write at least 10 characters")
    .max(1000, "Use 1,000 characters or fewer"),
});
type Values = z.infer<typeof schema>;

export function ContactForm() {
  const hydrated = useHydrated();
  const [sentTo, setSentTo] = useState("");
  const [failed, setFailed] = useState("");
  const done = useRef<HTMLHeadingElement>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { topic: topics[0], name: "", email: "", message: "" },
  });

  // The form has gone, so take the keyboard to what replaced it.
  useEffect(() => {
    if (sentTo) done.current?.focus();
  }, [sentTo]);

  if (sentTo)
    return (
      <div className={`${card} py-12 text-center`}>
        <h2 ref={done} tabIndex={-1} className="text-4xl outline-none">
          We got your message
        </h2>
        <p className="mt-2.5 wrap-anywhere">We will reply to {sentTo}.</p>
        <button
          type="button"
          onClick={() => setSentTo("")}
          className="btn mt-5 border border-cocoa/12 bg-white hover:bg-stone"
        >
          Send another message
        </button>
      </div>
    );

  return (
    <form
      noValidate
      onSubmit={handleSubmit(async (v) => {
        setFailed("");
        try {
          await sendEnquiry({ kind: "CONTACT", ...v });
        } catch (e) {
          setFailed((e as Error).message);
          return;
        }
        setSentTo(v.email);
        reset();
      })}
      className={card}
    >
      <h2 className="text-[28px]">Or send a note</h2>
      <div className="mt-4.5 grid gap-4">
        <Field label="What is it about?">
          {(a11y) => (
            <select {...register("topic")} {...a11y} className={field}>
              {topics.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          )}
        </Field>
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <Field label="Your name" error={errors.name?.message}>
            {(a11y) => (
              <input
                {...register("name")}
                {...a11y}
                autoComplete="name"
                placeholder="Adaeze Okafor"
                className={field}
              />
            )}
          </Field>
          <Field label="Email address" error={errors.email?.message}>
            {(a11y) => (
              <input
                {...register("email")}
                {...a11y}
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className={field}
              />
            )}
          </Field>
        </div>
        <Field label="Message" error={errors.message?.message}>
          {(a11y) => (
            <textarea
              {...register("message")}
              {...a11y}
              rows={5}
              placeholder="Include your order number if you have one"
              className={field}
            />
          )}
        </Field>
        {failed && (
          <p role="alert" className="rounded-xl bg-blush px-3.5 py-2.5 font-bold">
            {failed}
          </p>
        )}
        <button
          disabled={!hydrated || isSubmitting}
          className="btn min-h-13 bg-berry text-base text-white"
        >
          {isSubmitting ? "Sending…" : "Send message"}
        </button>
      </div>
    </form>
  );
}
