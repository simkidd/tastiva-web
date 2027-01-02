import { useId, type ReactNode } from "react";
import { input } from "./ui";

export const field = `${input} mt-1.5 font-normal max-md:text-base aria-invalid:border-berry`;

/** A label with its input, and a note or problem underneath. */
export function Field({
  label,
  error,
  note,
  children,
}: {
  label: string;
  error?: string;
  note?: string;
  children: (a11y: {
    "aria-invalid": boolean;
    "aria-describedby"?: string;
  }) => ReactNode;
}) {
  const id = useId();
  return (
    <div>
      <label className="block text-[15px] font-bold">
        {label}
        {children({
          "aria-invalid": !!error,
          "aria-describedby": error || note ? id : undefined,
        })}
      </label>
      <div id={id}>
        {error ? (
          <p role="alert" className="mt-1.5 text-sm font-bold text-berry">
            {error}
          </p>
        ) : (
          note && <p className="mt-1.5 text-sm">{note}</p>
        )}
      </div>
    </div>
  );
}
