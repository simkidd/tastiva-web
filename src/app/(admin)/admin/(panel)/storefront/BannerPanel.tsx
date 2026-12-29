"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Banner } from "@/lib/storefront";
import { SidePanel } from "@/components/admin/SidePanel";
import { input } from "@/components/ui";

type Field = {
  name: "title" | "text" | "link" | "position";
  label: string;
  help?: string;
  start: string | number;
  props: React.InputHTMLAttributes<HTMLInputElement>;
};
const fields: Field[] = [
  {
    name: "title",
    label: "Title",
    start: "",
    props: { required: true, minLength: 2, maxLength: 80 },
  },
  {
    name: "text",
    label: "Text",
    help: "Optional.",
    start: "",
    props: { maxLength: 200 },
  },
  {
    name: "link",
    label: "Page to open",
    help: "A page on this site, such as /shop or /bespoke.",
    start: "/shop",
    props: {
      required: true,
      pattern: "/(?![\\/\\\\])[\\w\\-\\/?=&]*",
      title: "Start with / and use a page on this site, such as /shop",
    },
  },
  {
    name: "position",
    label: "Order",
    help: "Lower numbers come first.",
    start: 0,
    props: { type: "number", min: 0, required: true },
  },
];

/** Edits a banner, or adds one when there is no banner. */
export function BannerPanel({
  banner,
  onClose,
}: {
  banner?: Banner;
  onClose: () => void;
}) {
  const client = useQueryClient();
  const save = useMutation({
    mutationFn: (body: Omit<Banner, "id">) =>
      api(
        banner ? `/storefront/banners/${banner.id}` : "/storefront/banners",
        body,
        banner ? "PATCH" : "POST",
      ),
    onSuccess: () => {
      toast.success(banner ? "Banner saved" : "Banner added");
      onClose();
      void client.invalidateQueries({ queryKey: ["storefront-admin"] });
    },
  });

  return (
    <SidePanel
      title={banner ? banner.title : "New banner"}
      onClose={onClose}
      footer={
        <>
          {save.isError && (
            <p role="alert" className="mb-3 text-sm font-bold text-pink">
              {save.error.message}
            </p>
          )}
          <button
            form="banner-form"
            disabled={save.isPending}
            className="btn w-full bg-pink text-white hover:bg-pink/90"
          >
            {save.isPending
              ? "Saving…"
              : banner
                ? "Save changes"
                : "Add banner"}
          </button>
        </>
      }
    >
      <form
        id="banner-form"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          save.mutate({
            title: String(f.get("title")).trim(),
            text: String(f.get("text")).trim(),
            link: String(f.get("link")).trim(),
            position: Number(f.get("position")),
            active: f.has("active"),
          });
        }}
        className="space-y-5 text-sm"
      >
        {fields.map((f, i) => (
          <div key={f.name} className="space-y-1">
            <label className="block space-y-1 font-bold">
              <span>{f.label}</span>
              <input
                name={f.name}
                defaultValue={banner?.[f.name] ?? f.start}
                aria-describedby={f.help ? `banner-${f.name}` : undefined}
                data-autofocus={i === 0 ? true : undefined}
                className={input}
                {...f.props}
              />
            </label>
            {f.help && (
              <p id={`banner-${f.name}`} className="text-cocoa/70">
                {f.help}
              </p>
            )}
          </div>
        ))}
        <label className="flex min-h-11 cursor-pointer items-center gap-3 font-bold">
          <input
            type="checkbox"
            name="active"
            defaultChecked={banner?.active ?? true}
            className="size-5 accent-pink"
          />
          Show on the homepage
        </label>
      </form>
    </SidePanel>
  );
}
