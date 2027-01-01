"use client";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { uploadImage } from "@/lib/admin";
import { getCartItemImage } from "@/lib/catalog";
import { saveDeal, type AdminDeal, type Deal } from "@/lib/deals";
import { SidePanel } from "@/components/admin/SidePanel";
import { input } from "@/components/ui";
import { PhotoField } from "../products/PhotoField";

type Field = {
  name: "name" | "contents" | "price" | "badge" | "position";
  label: string;
  help?: string;
  props: React.InputHTMLAttributes<HTMLInputElement>;
};
const fields: Field[] = [
  {
    name: "name",
    label: "Name",
    props: { required: true, minLength: 2, maxLength: 60 },
  },
  {
    name: "contents",
    label: "What’s inside, optional",
    help: "Customers see this under the name.",
    props: { maxLength: 200, placeholder: "For example: Jollof, slaw, zobo" },
  },
  {
    name: "price",
    label: "Price (₦)",
    props: { type: "number", min: 1, required: true },
  },
  {
    name: "badge",
    label: "Label, optional",
    props: { maxLength: 20, placeholder: "For example: Serves 10" },
  },
  {
    name: "position",
    label: "Order",
    help: "Lower numbers come first.",
    props: { type: "number", min: 0, max: 1000, required: true },
  },
];

/** Edits a deal, or adds one when there is no deal. */
export function DealPanel({
  deal,
  kind,
  onSaved,
  onClose,
}: {
  deal?: AdminDeal;
  /** Where a new deal starts. */
  kind: Deal["kind"];
  onSaved: (kind: Deal["kind"]) => void;
  onClose: () => void;
}) {
  const client = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  // Set after the first save, so a retry never adds a second deal.
  const [slug, setSlug] = useState(deal?.slug);
  const save = useMutation({
    mutationFn: async (f: FormData) => {
      const text = (name: string) => String(f.get(name)).trim();
      const input = {
        kind: text("kind") as Deal["kind"],
        name: text("name"),
        contents: text("contents"),
        price: Number(f.get("price")),
        badge: text("badge"),
        position: Number(f.get("position")),
        active: f.has("active"),
      };
      const saved = await saveDeal(input, slug);
      setSlug(saved);
      if (file)
        await uploadImage({ slug: saved }, file).catch((e: Error) => {
          throw new Error(
            `The details are saved, but not the photo. ${e.message}. Try again.`,
          );
        });
      return input;
    },
    onSuccess: (d) => {
      toast.success(deal ? `${d.name} saved` : `${d.name} added`);
      onSaved(d.kind);
      onClose();
    },
    onSettled: () => client.invalidateQueries({ queryKey: ["admin-deals"] }),
  });

  return (
    <SidePanel
      title={deal ? deal.name : "New deal"}
      onClose={onClose}
      footer={
        <>
          {save.isError && (
            <p role="alert" className="mb-3 text-sm font-bold text-pink">
              {save.error.message}
            </p>
          )}
          <button
            form="deal-form"
            disabled={save.isPending}
            className="btn w-full bg-pink text-white hover:bg-pink/90"
          >
            {save.isPending ? "Saving…" : deal ? "Save changes" : "Add deal"}
          </button>
        </>
      }
    >
      <form
        id="deal-form"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate(new FormData(e.currentTarget));
        }}
        className="space-y-5 text-sm"
      >
        {fields.map((f, i) => (
          <div key={f.name} className="space-y-1">
            <label className="block space-y-1 font-bold">
              <span>{f.label}</span>
              <input
                name={f.name}
                defaultValue={
                  deal?.[f.name] ?? (f.name === "position" ? 0 : "")
                }
                aria-describedby={f.help ? `deal-${f.name}` : undefined}
                data-autofocus={i === 0 ? true : undefined}
                className={input}
                {...f.props}
              />
            </label>
            {f.help && (
              <p id={`deal-${f.name}`} className="text-cocoa/70">
                {f.help}
              </p>
            )}
          </div>
        ))}
        <label className="block space-y-1 font-bold">
          <span>Homepage section</span>
          <select
            name="kind"
            defaultValue={deal?.kind ?? kind}
            className={input}
          >
            <option value="DEAL">Deals that make sense</option>
            <option value="PARTY">Feed the crowd (party boxes)</option>
          </select>
        </label>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 font-bold">
          <input
            type="checkbox"
            name="active"
            defaultChecked={deal?.active ?? true}
            className="size-5 accent-pink"
          />
          Show on the homepage
        </label>
        <PhotoField
          name={deal?.name ?? "New deal"}
          image={deal?.image ?? (deal && getCartItemImage(deal.slug))}
          file={file}
          onPick={setFile}
          disabled={save.isPending}
        />
      </form>
    </SidePanel>
  );
}
