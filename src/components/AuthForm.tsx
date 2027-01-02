"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { forgotPassword, signIn, useSession } from "@/lib/auth";
import { API_URL } from "@/lib/api";
import { nextAccountPage } from "@/lib/next-page";
import { useHydrated } from "@/lib/use-hydrated";
import { card, input } from "./ui";

type Mode = "login" | "register" | "forgot";
type V = { name: string; email: string; password: string };

// A full page load, so nothing kept from before signing in is shown.
const openAccount = () =>
  window.location.replace(
    nextAccountPage(new URLSearchParams(window.location.search).get("next")),
  );

export function AuthForm({ mode }: { mode: Mode }) {
  const setUser = useSession((s) => s.setUser);
  const hydrated = useHydrated();
  const [showPw, setShowPw] = useState(false);

  // Someone still signed in can lose the cookie that proxy.ts looks for. Put it back.
  useEffect(() => {
    if (mode === "forgot") return;
    void Promise.resolve(useSession.persist.rehydrate()).then(() => {
      const { user } = useSession.getState();
      if (!user) return;
      setUser(user);
      // Without cookies the account page would only send them back here.
      if (document.cookie.includes("tastiva_account=1")) openAccount();
    });
  }, [mode, setUser]);

  const schema = z.object({
    name:
      mode === "register"
        ? z.string().trim().min(2, "Enter your name")
        : z.string(),
    email: z.email("Enter a valid email"),
    password:
      mode === "forgot"
        ? z.string()
        : z.string().min(8, "Use at least 8 characters"),
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<V>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const submit = async (v: V) => {
    try {
      if (mode === "forgot") {
        await forgotPassword(v.email);
        toast.info("If that account exists, a reset link is on its way.");
        return;
      }
      setUser(
        await signIn({
          email: v.email,
          password: v.password,
          name: mode === "register" ? v.name : undefined,
        }),
      );
      openAccount();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const title = {
    login: "Welcome back",
    register: "Join Tastiva",
    forgot: "Reset password",
  }[mode];

  const subtitle = {
    login: "Sign in to view your saved addresses and past orders.",
    register: "Create an account for faster checkouts and order history.",
    forgot: "Enter your email and we’ll send you a reset link.",
  }[mode];

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 sm:py-14">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-4xl sm:text-5xl">{title}</h1>
          <p className="mt-2 text-sm text-cocoa/70">{subtitle}</p>
        </div>

        <form
          noValidate
          onSubmit={handleSubmit(submit)}
          className={`${card} space-y-4`}
        >
          {mode === "register" && (
            <label className="block space-y-1 text-sm font-bold">
              <span>Full name</span>
              <input
                {...register("name")}
                type="text"
                autoComplete="name"
                placeholder="Adaeze Okafor"
                className={input}
              />
              {errors.name?.message && (
                <span
                  role="alert"
                  className="block text-xs font-semibold text-pink"
                >
                  {errors.name.message}
                </span>
              )}
            </label>
          )}

          <label className="block space-y-1 text-sm font-bold">
            <span>Email address</span>
            <input
              {...register("email")}
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className={input}
            />
            {errors.email?.message && (
              <span
                role="alert"
                className="block text-xs font-semibold text-pink"
              >
                {errors.email.message}
              </span>
            )}
          </label>

          {mode !== "forgot" && (
            <label className="block space-y-1 text-sm font-bold">
              <span>Password</span>
              <div className="relative">
                <input
                  {...register("password")}
                  type={showPw ? "text" : "password"}
                  autoComplete={
                    mode === "register" ? "new-password" : "current-password"
                  }
                  placeholder="At least 8 characters"
                  className={`${input} pr-16`}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-xs font-bold text-cocoa/60 hover:text-cocoa"
                >
                  {showPw ? "Hide" : "Show"}
                </button>
              </div>
              {errors.password?.message && (
                <span
                  role="alert"
                  className="block text-xs font-semibold text-pink"
                >
                  {errors.password.message}
                </span>
              )}
            </label>
          )}

          <button
            disabled={!hydrated || isSubmitting}
            className="btn btn-lg w-full bg-pink text-white hover:bg-pink/90"
          >
            {
              {
                login: "Sign in",
                register: "Create account",
                forgot: "Send reset link",
              }[mode]
            }
          </button>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cocoa/10 pt-3 text-sm">
            {mode !== "login" && (
              <Link
                href="/login"
                className="font-bold text-cocoa underline underline-offset-4 hover:text-pink"
              >
                ← Back to sign in
              </Link>
            )}
            {mode === "login" && (
              <>
                <Link
                  href="/register"
                  className="font-bold text-pink underline underline-offset-4"
                >
                  Create account
                </Link>
                <Link
                  href="/forgot-password"
                  className="font-medium text-cocoa/70 underline underline-offset-4 hover:text-cocoa"
                >
                  Forgot password?
                </Link>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
