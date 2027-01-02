"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { adminLogin } from "@/lib/admin";
import { API_URL, ApiError } from "@/lib/api";
import { nextPage } from "@/lib/next-page";
import { useHydrated } from "@/lib/use-hydrated";
import { card, input } from "@/components/ui";

const schema = z.object({
  email: z.email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});
type Values = z.infer<typeof schema>;

const explain = (e: unknown) => {
  if (e instanceof ApiError && e.status === 429)
    return "Too many attempts. Wait a minute, then try again.";
  // The API refuses a password under 8 characters before checking it.
  if (e instanceof ApiError && e.status === 400)
    return "Wrong email or password";
  // The browser's own message for a lost connection.
  if (e instanceof TypeError)
    return "We couldn’t reach the shop. Check your connection and try again.";
  return (e as Error).message;
};

export function AdminLogin() {
  const hydrated = useHydrated();
  const [showPw, setShowPw] = useState(false);
  const [failed, setFailed] = useState("");
  // Stays busy after success, while the admin loads.
  const [opening, setOpening] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });
  const busy = isSubmitting || opening;

  const submit = async ({ email, password }: Values) => {
    setFailed("");
    try {
      await adminLogin(email, password);
      setOpening(true);
      window.location.assign(
        nextPage(new URLSearchParams(window.location.search).get("next")),
      );
    } catch (e) {
      setFailed(explain(e));
    }
  };

  const field = (name: keyof Values) => ({
    ...register(name),
    id: name,
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });
  const problem = (name: keyof Values) =>
    errors[name] && (
      <p
        id={`${name}-error`}
        role="alert"
        className="text-xs font-semibold text-pink"
      >
        {errors[name].message}
      </p>
    );

  return (
    <main className="pagehead-doodle grid min-h-dvh place-items-center bg-cocoa px-4 py-10">
      <div className="relative z-10 w-full max-w-md space-y-5">
        <Image
          src="/logo-light.svg"
          alt="Tastiva"
          width={1000}
          height={508}
          priority
          className="mx-auto h-auto w-36"
        />
        <form
          noValidate
          onSubmit={handleSubmit(submit)}
          className={`${card} space-y-5 sm:p-8`}
        >
          <div>
            <h1 className="text-4xl">Staff sign in</h1>
            <p className="mt-2 text-sm text-cocoa/70">
              Orders, products and shop settings.
            </p>
          </div>
          {!API_URL && (
            <p className="rounded-xl bg-mango/40 px-4 py-3 text-xs font-bold">
              Preview mode: any email and password will do. There is no real
              security.
            </p>
          )}
          <div className="space-y-1.5">
            <label htmlFor="email" className="block text-sm font-bold">
              Email address
            </label>
            <input
              {...field("email")}
              type="email"
              autoComplete="email"
              className={input}
            />
            {problem("email")}
          </div>
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <label htmlFor="password" className="font-bold">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-cocoa/70 underline underline-offset-4 hover:text-cocoa"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                {...field("password")}
                type={showPw ? "text" : "password"}
                autoComplete="current-password"
                className={`${input} pr-18`}
              />
              <button
                type="button"
                aria-label={showPw ? "Hide password" : "Show password"}
                onClick={() => setShowPw(!showPw)}
                className="absolute inset-y-1 right-1 cursor-pointer rounded-lg px-3 text-xs font-bold text-cocoa/70 hover:bg-stone hover:text-cocoa"
              >
                {showPw ? "Hide" : "Show"}
              </button>
            </div>
            {problem("password")}
          </div>
          {failed && (
            <p
              role="alert"
              className="rounded-xl bg-blush px-4 py-3 text-sm font-bold"
            >
              {failed}
            </p>
          )}
          <button
            disabled={!hydrated || busy}
            className="btn btn-lg w-full bg-pink text-white hover:bg-pink/90"
          >
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="text-center text-sm">
          <Link
            href="/"
            className="font-bold text-white/80 underline-offset-4 hover:text-white hover:underline"
          >
            Back to the shop
          </Link>
        </p>
      </div>
    </main>
  );
}
