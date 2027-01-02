"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Problem } from "@/components/AuthForm";
import { Field, field } from "@/components/Field";
import { card } from "@/components/ui";
import { errorText } from "@/lib/api";
import { saveName, useSession } from "@/lib/auth";

export function ProfileView() {
  const { user, setUser } = useSession();
  const [name, setName] = useState(user?.name ?? "");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  const [tooShort, setTooShort] = useState(false);

  return (
    <form
      noValidate
      className={card}
      onSubmit={async (e) => {
        e.preventDefault();
        const wanted = name.trim();
        setTooShort(wanted.length < 2);
        if (!user || wanted.length < 2) return;
        setFailed("");
        setBusy(true);
        try {
          await saveName(wanted);
          setUser({ ...user, name: wanted });
          toast.success("Name saved");
        } catch (e) {
          setFailed(errorText(e));
        } finally {
          setBusy(false);
        }
      }}
    >
      <h2 className="text-[28px]">Your details</h2>
      <div className="mt-4.5 grid max-w-[520px] gap-4">
        <Field
          label="Full name"
          error={tooShort ? "Enter your name" : undefined}
        >
          {(a11y) => (
            <input
              {...a11y}
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              maxLength={80}
              className={field}
            />
          )}
        </Field>
        <Field
          label="Email address"
          note="To change your email, contact us."
        >
          {(a11y) => (
            <input
              {...a11y}
              value={user?.email ?? ""}
              readOnly
              className={`${field} bg-stone!`}
            />
          )}
        </Field>
        <Problem>{failed}</Problem>
        <button
          disabled={busy}
          className="btn min-h-13 justify-self-start bg-berry text-base text-white"
        >
          Save name
        </button>
      </div>
    </form>
  );
}
