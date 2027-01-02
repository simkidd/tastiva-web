"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { AuthPage, Problem, textLink } from "@/components/AuthForm";
import { PasswordField } from "@/components/PasswordField";
import { api, API_URL, errorText } from "@/lib/api";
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
  const [failed, setFailed] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<V>({
    resolver: zodResolver(schema),
    defaultValues: { password: "" },
  });

  const submit = async ({ password }: V) => {
    setFailed("");
    if (!API_URL) {
      toast.info("Preview build: no password was changed.");
      return;
    }
    // The emailed link carries the token after the #, which browsers never send to a server.
    const token = window.location.hash.slice(1);
    if (!token) {
      setFailed("This reset link is incomplete. Request a new one.");
      return;
    }
    try {
      await api("/auth/reset-password", { token, password });
      toast.success("Password changed. Please sign in.");
      useSession.getState().setUser(null);
      router.replace("/login");
    } catch (e) {
      setFailed(errorText(e));
    }
  };

  return (
    <AuthPage
      title="New password"
      sub="Choose a new password for your Tastiva account."
    >
      <form noValidate onSubmit={handleSubmit(submit)} className="grid gap-4">
        <PasswordField
          {...register("password")}
          label="New password"
          error={errors.password?.message}
          autoComplete="new-password"
          placeholder="At least 8 characters"
        />
        <Problem>{failed}</Problem>
        <button
          disabled={!hydrated || isSubmitting}
          className="btn btn-lg min-h-13 w-full bg-berry text-white"
        >
          Save new password
        </button>
      </form>
      <div className="mt-3 flex flex-wrap justify-between gap-x-5">
        <Link href="/login" className={textLink}>
          Back to sign in
        </Link>
        <Link href="/forgot-password" className={textLink}>
          Request a new link
        </Link>
      </div>
    </AuthPage>
  );
}
