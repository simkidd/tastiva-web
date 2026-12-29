"use client";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { card } from "@/components/ui";
import { api, API_URL } from "@/lib/api";

export function VerifyEmail() {
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  // A button rather than an automatic call, so email link scanners don't use up the token.
  const confirm = async () => {
    if (!API_URL) {
      toast.info("Preview build: nothing to confirm.");
      return;
    }
    const token = window.location.hash.slice(1);
    if (!token) {
      toast.error("This link is incomplete. Send a new one from your account.");
      return;
    }
    setBusy(true);
    try {
      await api("/auth/verify-email", { token });
      setDone(true);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 sm:py-14">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center" aria-live="polite">
          <h1 className="text-4xl sm:text-5xl">
            {done ? "Email confirmed" : "Confirm your email"}
          </h1>
          <p className="mt-2 text-sm text-cocoa/70">
            {done
              ? "Thank you. Your account is all set."
              : "One tap and your Tastiva account is all set."}
          </p>
        </div>

        <div className={card}>
          {done ? (
            <Link
              href="/account"
              className="btn btn-lg w-full bg-cocoa text-white hover:bg-cocoa/90"
            >
              Go to my account
            </Link>
          ) : (
            <button
              type="button"
              onClick={confirm}
              disabled={busy}
              className="btn btn-lg w-full bg-pink text-white hover:bg-pink/90"
            >
              Confirm email
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
