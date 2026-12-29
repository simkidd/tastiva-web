"use client";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import { adminLogin } from "@/lib/admin";
import { API_URL } from "@/lib/api";
import { card, input } from "@/components/ui";

export function AdminLogin() {
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    const f = new FormData(e.currentTarget);
    try {
      await adminLogin(String(f.get("email")), String(f.get("password")));
      window.location.assign("/admin");
    } catch (err) {
      toast.error((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <main className="pagehead-doodle grid min-h-dvh place-items-center bg-cocoa p-4">
      <form
        onSubmit={submit}
        className={`${card} relative z-10 w-full max-w-sm space-y-4`}
      >
        <Image
          src="/logo.svg"
          alt="Tastiva"
          width={1000}
          height={508}
          priority
          className="mx-auto h-auto w-36"
        />
        <h1 className="text-center text-3xl">Staff sign in</h1>
        {!API_URL && (
          <p className="rounded-xl bg-mango px-3 py-2 text-xs font-bold">
            Preview mode: any email and 8 characters will do. There is no real
            security.
          </p>
        )}
        <label className="block space-y-1 text-sm font-bold">
          <span>Email address</span>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            className={input}
          />
        </label>
        <label className="block space-y-1 text-sm font-bold">
          <span>Password</span>
          <input
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="current-password"
            className={input}
          />
        </label>
        <button
          disabled={busy}
          className="btn btn-lg w-full bg-pink text-white hover:bg-pink/90"
        >
          Sign in
        </button>
      </form>
    </main>
  );
}
