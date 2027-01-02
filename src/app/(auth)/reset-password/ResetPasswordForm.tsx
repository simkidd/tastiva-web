"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { card, input } from "@/components/ui";
import { api, API_URL } from "@/lib/api";
import { useSession } from "@/lib/auth";
import { useHydrated } from "@/lib/use-hydrated";

const schema = z.object({
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .max(128, "Use 128 characters or fewer"),
});
type V = z.infer<typeof schema>;

export function ResetPasswordForm() {
  const router = useRouter();
  const hydrated = useHydrated();
  const [showPw, setShowPw] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<V>({
    resolver: zodResolver(schema),
    defaultValues: { password: "" },
  });

  const submit = async ({ password }: V) => {
    if (!API_URL) {
      toast.info("Preview build: no password was changed.");
      return;
    }
    // The emailed link carries the token after the #, which browsers never send to a server.
    const token = window.location.hash.slice(1);
    if (!token) {
      toast.error("This reset link is incomplete. Request a new one.");
      return;
    }
    try {
      await api("/auth/reset-password", { token, password });
      toast.success("Password changed. Please sign in.");
      useSession.getState().setUser(null);
      router.replace("/login");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 sm:py-14">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-4xl sm:text-5xl">New password</h1>
          <p className="mt-2 text-sm text-cocoa/70">
            Choose a new password for your Tastiva account.
          </p>
        </div>

        <form
          noValidate
          onSubmit={handleSubmit(submit)}
          className={`${card} space-y-4`}
        >
          <label className="block space-y-1 text-sm font-bold">
            <span>New password</span>
            <div className="relative">
              <input
                {...register("password")}
                type={showPw ? "text" : "password"}
                autoComplete="new-password"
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

          <button
            disabled={!hydrated || isSubmitting}
            className="btn btn-lg w-full bg-pink text-white hover:bg-pink/90"
          >
            Save new password
          </button>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cocoa/10 pt-3 text-sm">
            <Link
              href="/login"
              className="font-bold text-cocoa underline underline-offset-4 hover:text-pink"
            >
              ← Back to sign in
            </Link>
            <Link
              href="/forgot-password"
              className="font-medium text-cocoa/70 underline underline-offset-4 hover:text-cocoa"
            >
              Request a new link
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
