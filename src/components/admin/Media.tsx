"use client";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import {
  saveOptions,
  uploadImage,
  type AdminProduct,
  type OptionRow,
} from "@/lib/admin";
import { API_URL } from "@/lib/api";
import { card, input } from "@/components/ui";

export function Media({
  product,
  changed,
}: {
  product: AdminProduct;
  changed: () => void;
}) {
  const [image, setImage] = useState(product.image);
  const [busy, setBusy] = useState(false);
  const [rows, setRows] = useState<OptionRow[]>([
    ...product.sizes.map((s) => ({
      kind: "SIZE" as const,
      code: s.id,
      label: s.label,
      priceDelta: s.priceDelta,
    })),
    ...product.addOns.map((s) => ({
      kind: "ADDON" as const,
      code: s.id,
      label: s.label,
      priceDelta: s.priceDelta,
    })),
  ]);
  const set = (i: number, change: Partial<OptionRow>) =>
    setRows(rows.map((r, n) => (n === i ? { ...r, ...change } : r)));
  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    try {
      await task();
      toast.success("Saved");
      changed();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const slug = (s: string) =>
      s
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 30);
    void run(() =>
      saveOptions(
        product,
        rows.map((r) => ({ ...r, code: r.code || slug(r.label) })),
      ),
    );
  };

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[18rem_1fr]">
      <section className={`${card} space-y-3`}>
        <h2 className="text-2xl">Photo</h2>
        {image ? (
          <Image
            src={image}
            alt={product.name}
            width={320}
            height={320}
            className="aspect-square w-full rounded-2xl object-cover"
          />
        ) : (
          <p className="grid aspect-square place-items-center rounded-2xl bg-stone text-sm text-cocoa/60">
            No photo yet
          </p>
        )}
        <label className="block space-y-1 text-sm font-bold">
          <span>Upload a new photo</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={busy || !API_URL}
            className="block w-full text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-mango file:px-3 file:py-2 file:font-bold"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file)
                void run(async () =>
                  setImage(await uploadImage(product, file)),
                );
            }}
          />
          <span className="block text-xs font-normal text-cocoa/65">
            {API_URL
              ? "JPG, PNG or WebP, up to 5 MB."
              : "Connect the API to upload photos."}
          </span>
        </label>
      </section>
      <form onSubmit={save} className={`${card} space-y-3`}>
        <h2 className="text-2xl">Sizes and add-ons</h2>
        <p className="text-sm text-cocoa/70">
          The charge is added to the base price. If you use sizes, one of them
          must be 0.
        </p>
        {rows.map((r, i) => (
          <div key={i} className="flex flex-wrap gap-2">
            <select
              aria-label="Type"
              value={r.kind}
              onChange={(e) =>
                set(i, { kind: e.target.value as OptionRow["kind"] })
              }
              className={`${input} max-w-32`}
            >
              <option value="SIZE">Size</option>
              <option value="ADDON">Add-on</option>
            </select>
            <input
              aria-label="Option name"
              required
              maxLength={60}
              value={r.label}
              placeholder="Name"
              onChange={(e) => set(i, { label: e.target.value })}
              className={`${input} max-w-52`}
            />
            <input
              aria-label="Extra charge"
              type="number"
              required
              value={Number.isNaN(r.priceDelta) ? "" : r.priceDelta}
              onChange={(e) => set(i, { priceDelta: e.target.valueAsNumber })}
              className={`${input} max-w-28`}
            />
            <button
              type="button"
              className="btn btn-sm self-center text-pink hover:bg-blush"
              onClick={() => setRows(rows.filter((_, n) => n !== i))}
            >
              Remove
            </button>
          </div>
        ))}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn border border-cocoa/15 hover:border-cocoa"
            onClick={() =>
              setRows([
                ...rows,
                { kind: "ADDON", code: "", label: "", priceDelta: 0 },
              ])
            }
          >
            Add option
          </button>
          <button
            disabled={busy}
            className="btn bg-cocoa text-white hover:bg-cocoa/90"
          >
            Save options
          </button>
        </div>
      </form>
    </div>
  );
}
