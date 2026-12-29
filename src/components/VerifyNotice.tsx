"use client";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { api, API_URL } from "@/lib/api";

/** Asks signed-in customers to confirm their email. Shows nothing once confirmed, or without an API. */
export function VerifyNotice() {
  const [sending, setSending] = useState(false);
  const me = useQuery({
    queryKey: ["me"],
    queryFn: async () =>
      (await api<{ emailVerifiedAt: string | null }>("/auth/me")).data,
    enabled: !!API_URL,
    retry: false,
  });

  if (!me.data || me.data.emailVerifiedAt) return null;

  const resend = async () => {
    setSending(true);
    try {
      await api("/auth/resend-verification", {});
      toast.success("Link sent. Check your email.");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-mango/50 bg-mango/20 p-5">
      <div>
        <p className="font-bold">Please confirm your email address</p>
        <p className="mt-0.5 text-xs text-cocoa/70">
          Use the link we emailed you when you joined.
        </p>
      </div>
      <button
        type="button"
        onClick={resend}
        disabled={sending}
        className="btn btn-sm bg-cocoa text-white hover:bg-cocoa/90"
      >
        Send the link again
      </button>
    </div>
  );
}
