"use client";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { categoryName, setStock, type StockItem } from "@/lib/admin";
import { SidePanel } from "@/components/admin/SidePanel";
import { StockLevel } from "@/components/admin/StockLevel";
import { input } from "@/components/ui";

const reasons = [
  "Stock count",
  "New stock arrived",
  "Damaged or expired",
  "Other",
];

export function StockPanel({
  item,
  onClose,
}: {
  item: StockItem;
  onClose: () => void;
}) {
  const client = useQueryClient();
  const [count, setCount] = useState("");
  const [reason, setReason] = useState(reasons[0]);
  const [other, setOther] = useState("");
  const save = useMutation({
    mutationFn: () =>
      setStock(
        item.slug,
        Number(count),
        reason === "Other" ? other.trim() : reason,
      ),
    onSuccess: () => {
      toast.success(`${item.name}: ${count} in stock`);
      onClose();
      for (const key of ["inventory", "low-stock"])
        void client.invalidateQueries({ queryKey: [key] });
    },
  });

  const valid = /^\d+$/.test(count);
  const change = valid ? Number(count) - (item.stock ?? 0) : 0;

  return (
    <SidePanel
      title={item.name}
      note={categoryName(item.category)}
      onClose={onClose}
      footer={
        <>
          {save.isError && (
            <p role="alert" className="mb-3 text-sm font-bold text-pink">
              {save.error.message}
            </p>
          )}
          <button
            form="stock-form"
            disabled={save.isPending}
            className="btn w-full bg-pink text-white hover:bg-pink/90"
          >
            {save.isPending ? "Saving…" : "Save stock"}
          </button>
        </>
      }
    >
      <form
        id="stock-form"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate();
        }}
        className="space-y-6 text-sm"
      >
        <div>
          <p className="text-cocoa/70">In stock now</p>
          <p className="mt-1 text-2xl font-bold tabular-nums">
            <StockLevel stock={item.stock} />
          </p>
        </div>
        {item.stock === null && (
          <p className="rounded-xl bg-stone p-3">
            Customers can always order this product. Once you save a number,
            each order takes from it and the shop stops selling at 0. You can’t
            turn tracking off again from the admin.
          </p>
        )}
        <div className="space-y-1">
          <label className="block space-y-1 font-bold">
            <span>New count</span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={1000000}
              step={1}
              required
              data-autofocus
              value={count}
              onChange={(e) => setCount(e.target.value)}
              className={input}
            />
          </label>
          <p role="status" className="min-h-5 text-cocoa/70">
            {valid &&
              item.stock !== null &&
              (change
                ? `${Math.abs(change)} ${change > 0 ? "more" : "fewer"} than now`
                : "Same as now")}
          </p>
        </div>
        <fieldset className="space-y-1">
          <legend className="mb-1 font-bold">Why it changed</legend>
          {reasons.map((r) => (
            <label
              key={r}
              className="flex min-h-10 cursor-pointer items-center gap-3"
            >
              <input
                type="radio"
                name="reason"
                value={r}
                checked={reason === r}
                onChange={() => setReason(r)}
                className="size-4.5 accent-pink"
              />
              {r}
            </label>
          ))}
          {reason === "Other" && (
            <input
              aria-label="Other reason"
              placeholder="Say why"
              required
              pattern="\s*\S.*\S.*\S\s*"
              title="Use at least 3 letters"
              maxLength={100}
              value={other}
              onChange={(e) => setOther(e.target.value)}
              className={input}
            />
          )}
        </fieldset>
      </form>
    </SidePanel>
  );
}
