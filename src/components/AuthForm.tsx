"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { errorText } from "@/lib/api";
import { forgotPassword, signIn, useSession } from "@/lib/auth";
import { nextAccountPage } from "@/lib/next-page";
import { useHydrated } from "@/lib/use-hydrated";
import { Field, field } from "./Field";
import { PasswordField } from "./PasswordField";
import { card, PageHead } from "./ui";

type Mode = "login" | "register" | "forgot";
type V = { name: string; email: string; password: string };

const words = {
  login: {
    title: "Welcome back",
    sub: "Sign in to see your orders.",
    button: "Sign in",
  },
  register: {
    title: "Join Tastiva",
    sub: "Keep all your orders in one place.",
    button: "Create account",
  },
  forgot: {
    title: "Forgot your password?",
    sub: "Enter your email and we’ll send you a link to choose a new one.",
    button: "Send reset link",
  },
};

export const textLink =
  "inline-flex min-h-11 items-center font-bold underline underline-offset-4";

/** Header and box shared by the sign-in, password and email pages. */
export function AuthPage({
  title,
  sub,
  children,
}: {
  title: string;
  sub: string;
  children: ReactNode;
}) {
  return (
    <>
      <PageHead title={title} sub={sub} art="person" slim />
      <div className="mx-auto w-full max-w-[520px] px-4 pt-7 pb-16">
        <div className={card}>{children}</div>
      </div>
    </>
  );
}

export const Problem = ({ children }: { children?: string }) =>
  children ? (
    <p role="alert" className="rounded-xl bg-blush px-3.5 py-2.5 font-bold">
      {children}
    </p>
  ) : null;

// A full page load, so nothing kept from before signing in is shown.
const openAccount = () =>
  window.location.replace(
    nextAccountPage(new URLSearchParams(window.location.search).get("next")),
  );

export function AuthForm({ mode }: { mode: Mode }) {
  const setUser = useSession((s) => s.setUser);
  const hydrated = useHydrated();
  const [failed, setFailed] = useState("");
  const [linkSent, setLinkSent] = useState("");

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

  // Registered in the order they appear, so the cursor goes to the first one that needs fixing.
  const boxes = {
    name: register("name"),
    email: register("email"),
    password: register("password"),
  };

  const submit = async (v: V) => {
    setFailed("");
    try {
      if (mode === "forgot") {
        await forgotPassword(v.email);
        setLinkSent(v.email);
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
      setFailed(errorText(e));
    }
  };

  const { title, sub, button } = words[mode];

  if (linkSent)
    return (
      <AuthPage title="Check your email" sub="The link opens a page to choose a new password.">
        <p role="status" className="wrap-anywhere">
          If <b>{linkSent}</b> has an account, a reset link is on its way. Look
          in your spam folder if it doesn’t arrive.
        </p>
        <button
          type="button"
          onClick={() => setLinkSent("")}
          className="btn mt-5 border border-cocoa/12 bg-white hover:bg-stone"
        >
          Use another email
        </button>
      </AuthPage>
    );

  return (
    <AuthPage title={title} sub={sub}>
      <form noValidate onSubmit={handleSubmit(submit)} className="grid gap-4">
        {mode === "register" && (
          <Field label="Full name" error={errors.name?.message}>
            {(a11y) => (
              <input
                {...boxes.name}
                {...a11y}
                autoComplete="name"
                placeholder="Adaeze Okafor"
                className={field}
              />
            )}
          </Field>
        )}
        <Field label="Email address" error={errors.email?.message}>
          {(a11y) => (
            <input
              {...boxes.email}
              {...a11y}
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className={field}
            />
          )}
        </Field>
        {mode !== "forgot" && (
          <PasswordField
            {...boxes.password}
            label="Password"
            error={errors.password?.message}
            autoComplete={
              mode === "register" ? "new-password" : "current-password"
            }
            placeholder="At least 8 characters"
          />
        )}
        <Problem>{failed}</Problem>
        <button
          disabled={!hydrated || isSubmitting}
          className="btn btn-lg min-h-13 w-full bg-berry text-white"
        >
          {button}
        </button>
      </form>
      <div className="mt-3 flex flex-wrap justify-between gap-x-5">
        {mode === "login" ? (
          <>
            <Link href="/register" className={textLink}>
              Create account
            </Link>
            <Link href="/forgot-password" className={textLink}>
              Forgot password?
            </Link>
          </>
        ) : (
          <Link href="/login" className={textLink}>
            {mode === "register" ? "I already have an account" : "Back to sign in"}
          </Link>
        )}
      </div>
    </AuthPage>
  );
}
