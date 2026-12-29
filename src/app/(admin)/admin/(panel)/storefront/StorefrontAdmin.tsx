"use client";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, API_URL } from "@/lib/api";
import type { Banner, Settings, Storefront } from "@/lib/storefront";
import { AdminHead, ListState } from "@/components/admin/AdminHead";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { card, input } from "@/components/ui";

const details: [keyof Settings, string, number][] = [
  ["announcement", "Announcement bar", 160],
  ["phone", "Phone", 30],
  ["email", "Email", 120],
  ["address", "Address", 200],
  ["hours", "Opening hours", 120],
];

export function StorefrontAdmin() {
  const client = useQueryClient();
  const [deleting, setDeleting] = useState<Banner | null>(null);
  const q = useQuery({
    queryKey: ["storefront-admin"],
    queryFn: async () => (await api<Storefront>("/storefront/admin")).data,
    enabled: !!API_URL,
  });
  const run = async (task: () => Promise<unknown>) => {
    try {
      await task();
      toast.success("Saved");
      await client.invalidateQueries({ queryKey: ["storefront-admin"] });
    } catch (e) {
      toast.error((e as Error).message);
    }
  };
  const field = (
    name: string,
    label: string,
    value: string | number,
    props: React.InputHTMLAttributes<HTMLInputElement> = {},
  ) => (
    <label key={name} className="block space-y-1 text-sm font-bold">
      <span>{label}</span>
      <input name={name} defaultValue={value} className={input} {...props} />
    </label>
  );
  const banner = (b?: Banner) => (
    <form
      key={b ? JSON.stringify(b) : "new"}
      className={`${card} grid gap-4 md:grid-cols-2`}
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const f = new FormData(form);
        const body = {
          title: String(f.get("title")),
          text: String(f.get("text")),
          link: String(f.get("link")),
          position: Number(f.get("position")),
          active: f.has("active"),
        };
        void run(async () => {
          await api(
            b ? `/storefront/banners/${b.id}` : "/storefront/banners",
            body,
            b ? "PATCH" : "POST",
          );
          if (!b) form.reset();
        });
      }}
    >
      <h3 className="text-xl md:col-span-2">{b ? b.title : "New banner"}</h3>
      {field("title", "Title", b?.title ?? "", {
        required: true,
        minLength: 2,
        maxLength: 80,
      })}
      {field("text", "Text", b?.text ?? "", { maxLength: 200 })}
      {field("link", "Page to open", b?.link ?? "/shop", { required: true })}
      {field("position", "Order", b?.position ?? 0, {
        type: "number",
        min: 0,
        required: true,
      })}
      <label className="flex min-h-11 items-center gap-2 text-sm font-bold">
        <input
          type="checkbox"
          name="active"
          defaultChecked={b?.active ?? true}
          className="size-5 accent-pink"
        />{" "}
        Show on homepage
      </label>
      <div className="flex justify-end gap-2">
        {b && (
          <button
            type="button"
            className="btn text-pink hover:bg-blush"
            onClick={() => setDeleting(b)}
          >
            Delete
          </button>
        )}
        <button className="btn bg-cocoa text-white hover:bg-cocoa/90">
          {b ? "Save banner" : "Add banner"}
        </button>
      </div>
    </form>
  );

  return (
    <>
      <AdminHead
        title="Storefront"
        note={
          API_URL
            ? "Shown in the shop header, homepage and contact page. Leave a detail blank to use the standard text."
            : "Connect the API to edit the storefront."
        }
      />
      <ListState pending={q.isLoading} error={q.error} />
      {q.data && (
        <>
          <form
            className={`${card} grid gap-4 md:grid-cols-2`}
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              void run(() =>
                api(
                  "/storefront/settings",
                  Object.fromEntries(
                    details.map(([k]) => [k, String(f.get(k))]),
                  ),
                  "PUT",
                ),
              );
            }}
          >
            <h2 className="text-2xl md:col-span-2">Business details</h2>
            {details.map(([k, label, maxLength]) =>
              field(k, label, q.data.settings[k], { maxLength }),
            )}
            <div className="flex items-end justify-end">
              <button className="btn bg-cocoa text-white hover:bg-cocoa/90">
                Save details
              </button>
            </div>
          </form>
          <h2 className="text-2xl">Homepage banners</h2>
          {q.data.banners.map(banner)}
          {banner()}
        </>
      )}
      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.title}?`}
          confirm="Delete banner"
          cancel="Keep it"
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await api(
              `/storefront/banners/${deleting.id}`,
              undefined,
              "DELETE",
            );
            toast.success("Banner deleted");
            void client.invalidateQueries({ queryKey: ["storefront-admin"] });
          }}
        >
          It will be removed from the homepage. This can’t be undone.
        </ConfirmDialog>
      )}
    </>
  );
}
