"use client";
import { useFieldArray, useFormContext } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { input } from "@/components/ui";
import type { ProductValues } from "./ProductForm";

/** Editable rows for a product's sizes or add-ons. */
export function OptionFields({
  list,
  title,
  note,
  add,
}: {
  list: "sizes" | "addOns";
  title: string;
  note: string;
  add: string;
}) {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<ProductValues>();
  const { fields, append, remove } = useFieldArray({ control, name: list });
  const problem = errors[list]?.root?.message ?? errors[list]?.message;
  const one = list === "sizes" ? "Size" : "Add-on";

  return (
    <div role="group" aria-label={title} className="space-y-3">
      <div>
        <h2 className="text-2xl">{title}</h2>
        <p className="mt-1.5 text-sm text-cocoa/70">{note}</p>
      </div>
      {fields.length > 0 && (
        <div
          aria-hidden
          className="flex gap-2 pr-13 text-xs font-bold text-cocoa/65"
        >
          <span className="flex-1">Name</span>
          <span className="w-28">Extra (₦)</span>
        </div>
      )}
      {fields.map((f, i) => {
        const bad = errors[list]?.[i];
        const message = bad?.label?.message ?? bad?.priceDelta?.message;
        return (
          <div key={f.id}>
            <div className="flex items-center gap-2">
              <input
                aria-label={`${one} ${i + 1} name`}
                aria-invalid={bad?.label ? true : undefined}
                {...register(`${list}.${i}.label`)}
                className={`${input} min-w-0 flex-1`}
              />
              <div className="w-28 shrink-0">
                <input
                  type="number"
                  aria-label={`${one} ${i + 1} extra charge`}
                  aria-invalid={bad?.priceDelta ? true : undefined}
                  {...register(`${list}.${i}.priceDelta`, {
                    valueAsNumber: true,
                  })}
                  className={input}
                />
              </div>
              <button
                type="button"
                aria-label={`Remove ${one.toLowerCase()} ${i + 1}`}
                onClick={() => remove(i)}
                className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-cocoa/70 hover:bg-blush hover:text-pink"
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
            {message && (
              <p role="alert" className="mt-1 text-xs font-semibold text-pink">
                {message}
              </p>
            )}
          </div>
        );
      })}
      {problem && (
        <p role="alert" className="text-xs font-semibold text-pink">
          {problem}
        </p>
      )}
      <button
        type="button"
        onClick={() => append({ code: "", label: "", priceDelta: 0 })}
        className="btn btn-sm border border-cocoa/15 hover:border-cocoa"
      >
        <Plus className="size-4" aria-hidden />
        {add}
      </button>
    </div>
  );
}
