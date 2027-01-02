"use client";
import { Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { MAX_QTY, type Line } from "@/lib/pricing";
import { useCart } from "@/stores/cart.store";

/** Adds a product or deal that has no options, then becomes a quantity stepper. */
export function AddButton({
  line,
  className = "bg-cocoa text-white",
}: {
  line: Omit<Line, "qty">;
  className?: string;
}) {
  const qty = useCart((s) => s.lines.find((l) => l.key === line.key)?.qty ?? 0);
  const add = useCart((s) => s.add);
  const setQty = useCart((s) => s.setQty);

  // One element for both states, so the keyboard stays on the button just pressed.
  return (
    <span
      className={`inline-flex min-h-11 items-center justify-between rounded-xl text-sm font-bold ${className}`}
    >
      {qty > 0 && (
        <>
          <button
            type="button"
            aria-label={`One less ${line.name}`}
            className="grid size-11 cursor-pointer place-items-center rounded-xl"
            onClick={(e) => {
              // This button goes away at zero, so hand the focus to Add.
              if (qty === 1)
                (e.currentTarget.parentElement?.lastElementChild as HTMLElement).focus();
              setQty(line.key, qty - 1);
            }}
          >
            <Minus size={18} aria-hidden="true" />
          </button>
          <output className="min-w-5 text-center text-base tabular-nums">
            {qty}
          </output>
        </>
      )}
      <button
        key="add"
        type="button"
        aria-label={qty ? `One more ${line.name}` : `Add ${line.name}`}
        disabled={qty >= MAX_QTY}
        className={`grid cursor-pointer place-items-center rounded-xl disabled:cursor-default disabled:opacity-50 ${qty ? "size-11" : "min-h-11 flex-1 px-5"}`}
        onClick={() => {
          add({ ...line, qty: 1 });
          if (!qty) toast.success(`${line.name} added to your bag`);
        }}
      >
        {qty ? <Plus size={18} aria-hidden="true" /> : "Add"}
      </button>
    </span>
  );
}
