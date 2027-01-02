"use client";
import { useState, type ComponentProps } from "react";
import { Field, field } from "./Field";

/** A password with a button to show what was typed. */
export function PasswordField({
  label,
  error,
  ...props
}: { label: string; error?: string } & ComponentProps<"input">) {
  const [shown, setShown] = useState(false);
  return (
    <Field label={label} error={error}>
      {(a11y) => (
        <span className="relative mt-1.5 block">
          <input
            {...props}
            {...a11y}
            // Without this the button would be read out as part of the name.
            aria-label={label}
            type={shown ? "text" : "password"}
            className={`${field} mt-0! pr-18`}
          />
          <button
            type="button"
            aria-label={shown ? "Hide password" : "Show password"}
            onClick={() => setShown(!shown)}
            className="absolute inset-y-0.5 right-0.5 cursor-pointer rounded-[10px] px-4 text-sm font-bold hover:bg-stone"
          >
            {shown ? "Hide" : "Show"}
          </button>
        </span>
      )}
    </Field>
  );
}
