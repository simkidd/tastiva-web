"use client";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api, API_URL } from "@/lib/api";
import {
  standardDetails,
  type Banner,
  type Settings,
  type Storefront,
} from "@/lib/storefront";
import { AdminHead, ListState } from "@/components/admin/AdminHead";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import {
  DataTable,
  RowAction,
  type Column,
} from "@/components/admin/DataTable";
import { Pill } from "@/components/admin/Pill";
import { card, input } from "@/components/ui";
import { BannerPanel } from "./BannerPanel";

const details: {
  name: keyof Settings;
  label: string;
  max: number;
  props?: React.InputHTMLAttributes<HTMLInputElement>;
}[] = [
  { name: "announcement", label: "Announcement bar", max: 160 },
  { name: "phone", label: "Phone", max: 30 },
  {
    name: "whatsapp",
    label: "WhatsApp number",
    max: 30,
    props: {
      type: "tel",
      pattern: "\\s*\\+?[\\d \\(\\)\\-]{7,30}\\s*",
      title: "Use digits only, such as 0801 234 5678",
    },
  },
  {
    name: "email",
    label: "Email (fill this in to get new-order alerts)",
    max: 120,
  },
  { name: "hours", label: "Opening hours", max: 120 },
  { name: "address", label: "Address", max: 200 },
];

const shown = (b: Banner) => (
  <Pill on={b.active}>{b.active ? "Shown" : "Hidden"}</Pill>
);
const columns: Column<Banner>[] = [
  { key: "title", header: "Banner", cell: (b) => b.title },
  {
    key: "text",
    header: "Text",
    cell: (b) => b.text || <span className="text-cocoa/60">–</span>,
    className: "max-lg:hidden",
  },
  {
    key: "link",
    header: "Opens",
    cell: (b) => <span className="break-all">{b.link}</span>,
  },
  { key: "position", header: "Order", cell: (b) => b.position },
  { key: "active", header: "Status", cell: shown },
];

export function StorefrontAdmin() {
  const client = useQueryClient();
  const [open, setOpen] = useState<Banner | "new" | null>(null);
  const [deleting, setDeleting] = useState<Banner | null>(null);
  const q = useQuery({
    queryKey: ["storefront-admin"],
    queryFn: async () => (await api<Storefront>("/storefront/admin")).data,
    enabled: !!API_URL,
  });
  const refresh = () =>
    client.invalidateQueries({ queryKey: ["storefront-admin"] });
  const save = useMutation({
    mutationFn: (body: object) => api("/storefront/settings", body, "PUT"),
    onSuccess: () => {
      toast.success("Business details saved");
      void refresh();
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <>
      <AdminHead
        title="Storefront"
        note={
          API_URL
            ? "What customers see in the shop header, homepage and contact page."
            : "Connect the API to edit the storefront."
        }
      />
      <ListState pending={q.isLoading} error={q.data ? null : q.error} />
      {q.data && (
        <>
          <form
            className={`${card} grid gap-x-4 gap-y-5 md:grid-cols-2`}
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              save.mutate(
                Object.fromEntries(
                  details.map((d) => [d.name, String(f.get(d.name)).trim()]),
                ),
              );
            }}
          >
            <div className="md:col-span-2">
              <h2 className="text-2xl">Business details</h2>
              <p className="mt-1.5 text-sm text-cocoa/70">
                Leave a box empty to use the standard text shown in grey.
              </p>
            </div>
            {details.map((d) => (
              <label
                key={d.name}
                className={`block space-y-1 text-sm font-bold ${d.name === "announcement" || d.name === "address" ? "md:col-span-2" : ""}`}
              >
                <span>{d.label}</span>
                <input
                  name={d.name}
                  maxLength={d.max}
                  {...d.props}
                  defaultValue={q.data.settings[d.name]}
                  placeholder={standardDetails[d.name]}
                  className={input}
                />
              </label>
            ))}
            <div className="flex justify-end md:col-span-2">
              <button
                disabled={save.isPending}
                className="btn min-h-12 bg-pink text-white hover:bg-pink/90"
              >
                {save.isPending ? "Saving…" : "Save details"}
              </button>
            </div>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
            <h2 className="text-2xl">Homepage banners</h2>
            <button
              type="button"
              onClick={() => setOpen("new")}
              className="btn bg-pink text-white hover:bg-pink/90"
            >
              <Plus className="size-4" aria-hidden />
              Add banner
            </button>
          </div>
          <DataTable
            label="Homepage banners"
            rows={q.data.banners}
            columns={columns}
            rowKey={(b) => String(b.id)}
            onOpen={setOpen}
            selected={open && open !== "new" ? open.id : null}
            actions={(b) => (
              <>
                <RowAction
                  label={`Edit ${b.title}`}
                  icon={Pencil}
                  onClick={() => setOpen(b)}
                />
                <RowAction
                  label={`Delete ${b.title}`}
                  icon={Trash2}
                  onClick={() => setDeleting(b)}
                />
              </>
            )}
            empty="No banners yet, so the homepage doesn’t show the offers section."
            mobile={(b) => (
              <div className="flex items-center justify-between gap-3">
                <span className="break-all text-cocoa/70">
                  Opens {b.link} · order {b.position}
                </span>
                {shown(b)}
              </div>
            )}
          />
        </>
      )}
      {open && (
        <BannerPanel
          key={open === "new" ? "new" : open.id}
          banner={open === "new" ? undefined : open}
          onClose={() => setOpen(null)}
        />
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
            void refresh();
          }}
        >
          It will be removed from the homepage. This can’t be undone.
        </ConfirmDialog>
      )}
    </>
  );
}
