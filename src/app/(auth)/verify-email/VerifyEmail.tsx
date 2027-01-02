"use client";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { AuthPage, Problem } from "@/components/AuthForm";
import { api, API_URL, errorText } from "@/lib/api";

export function VerifyEmail() {
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");

  // A button rather than an automatic call, so email link scanners don't use up the token.
  const confirm = async () => {
    if (!API_URL) {
      toast.info("Preview build: nothing to confirm.");
      return;
    }
    const token = window.location.hash.slice(1);
    if (!token) {
      setFailed("This link is incomplete. Send a new one from your account.");
      return;
    }
    setFailed("");
    setBusy(true);
    try {
      await api("/auth/verify-email", { token });
      setDone(true);
    } catch (e) {
      setFailed(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthPage
      title={done ? "Email confirmed" : "Confirm your email"}
      sub={
        done
          ? "Thank you. Your account is all set."
          : "One tap and your Tastiva account is all set."
      }
    >
      <div role="status" className="grid gap-4">
        {done ? (
          <Link
            href="/account"
            className="btn btn-lg min-h-13 w-full bg-cocoa text-white"
          >
            Go to my account
          </Link>
        ) : (
          <button
            type="button"
            onClick={confirm}
            disabled={busy}
            className="btn btn-lg min-h-13 w-full bg-berry text-white"
          >
            Confirm email
          </button>
        )}
        <Problem>{failed}</Problem>
      </div>
    </AuthPage>
  );
}
