"use client";
import { useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { offersKey, saveOffers, useOffers } from "@/hooks/useOffers";
import { api, API_URL } from "@/lib/api";
import { offersProblem, tidy, type Offers } from "@/lib/offers";
import {
  sampleAnnouncement,
  saveAnnouncement,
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
import { FilterTabs } from "@/components/admin/FilterTabs";
import { Pill } from "@/components/admin/Pill";
import { SaveBar } from "@/components/admin/SaveBar";
import { card, input } from "@/components/ui";
import { BannerPanel } from "./BannerPanel";
import { OffersPreview, PopupCard, SocialCard, StripCard } from "./OfferCards";

const details: {
  name: keyof Settings;
  label: string;
  max: number;
  props?: React.InputHTMLAttributes<HTMLInputElement>;
}[] = [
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

type Draft = { offers: Offers; announcement: string };

/** Everything here shares one draft and one save bar. Banners and business details save by themselves. */
function OffersEditor({
  saved,
  settings,
  banners,
  business,
}: {
  saved: Draft;
  /** What the API has now. Missing without an API. */
  settings?: Settings;
  banners: ReactNode;
  business: ReactNode;
}) {
  const client = useQueryClient();
  const [tab, setTab] = useState("offers");
  const [draft, setDraft] = useState(saved);
  const [problem, setProblem] = useState("");
  const change = (part: Partial<Draft>) => {
    setDraft({ ...draft, ...part });
    setProblem("");
  };
  const edit = {
    offers: draft.offers,
    onChange: (offers: Offers) => change({ offers }),
  };
  const save = useMutation({
    mutationFn: async (d: Draft) => {
      await saveAnnouncement(d.announcement, settings);
      if (!API_URL) await saveOffers(d.offers);
    },
    onSuccess: (_, d) => {
      toast.success("Changes saved");
      client.setQueryData(offersKey, d.offers);
      void client.invalidateQueries({ queryKey: ["storefront"] });
      void client.invalidateQueries({ queryKey: ["storefront-admin"] });
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <>
      <FilterTabs
        label="Part of the storefront"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "offers", label: "Offers" },
          { id: "links", label: "Contact and links" },
        ]}
      />
      <div
        className={`grid items-start gap-5 ${API_URL ? "" : "xl:grid-cols-[minmax(0,1fr)_360px]"}`}
      >
        {/* Both stay on the page, so moving between tabs loses nothing. */}
        <div hidden={tab !== "offers"} className="min-w-0 space-y-5">
          {!API_URL && (
            <>
              <PopupCard {...edit} />
              <StripCard {...edit} />
            </>
          )}
          <section className={card}>
            <h2 className="text-2xl">Announcement bar</h2>
            <p className="mt-1.5 mb-4 text-sm text-cocoa/70">
              The thin line at the very top of every page. Leave it empty to use
              the standard text shown in grey.
            </p>
            <input
              aria-label="Announcement"
              maxLength={160}
              value={draft.announcement}
              placeholder={standardDetails.announcement}
              onChange={(e) => change({ announcement: e.target.value })}
              className={input}
            />
          </section>
          {banners}
        </div>
        <div hidden={tab !== "links"} className="min-w-0 space-y-5">
          {!API_URL && <SocialCard {...edit} />}
          {business}
        </div>
        {!API_URL && <OffersPreview {...draft} tab={tab} />}
      </div>
      {JSON.stringify(draft) !== JSON.stringify(saved) && (
        <SaveBar
          problem={problem}
          saving={save.isPending}
          onUndo={() => {
            setDraft(saved);
            setProblem("");
          }}
          onSave={() => {
            const wrong = offersProblem(draft.offers);
            if (wrong) return setProblem(wrong);
            const next = {
              offers: tidy(draft.offers),
              announcement: draft.announcement.trim(),
            };
            setDraft(next);
            save.mutate(next);
          }}
        />
      )}
    </>
  );
}

/** Stands in for a part that only works with the API. */
const needsApi = (title: string) => (
  <section className={card}>
    <h2 className="text-2xl">{title}</h2>
    <p className="mt-1.5 text-sm text-cocoa/70">
      Connect the API to edit these.
    </p>
  </section>
);

export function StorefrontAdmin() {
  const { offers, ready } = useOffers();
  const client = useQueryClient();
  const [open, setOpen] = useState<Banner | "new" | null>(null);
  const [deleting, setDeleting] = useState<Banner | null>(null);
  const q = useQuery({
    queryKey: ["storefront-admin"],
    queryFn: async (): Promise<Storefront> =>
      API_URL
        ? (await api<Storefront>("/storefront/admin")).data
        : {
            settings: { ...standardDetails, announcement: sampleAnnouncement() },
            banners: [],
          },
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
            ? "What customers see around the shop. The popup, scrolling strip and social links still need their API part."
            : "The offers, messages and links customers see around the shop."
        }
      />
      <ListState pending={q.isLoading} error={q.data ? null : q.error} />
      {q.data && ready && (
        <OffersEditor
          saved={{ offers, announcement: q.data.settings.announcement }}
          settings={API_URL ? q.data.settings : undefined}
          business={
            !API_URL ? (
              needsApi("Business details")
            ) : (
              <form
                className={`${card} grid gap-x-4 gap-y-5 md:grid-cols-2`}
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  save.mutate(
                    {
                      announcement: q.data.settings.announcement,
                      ...Object.fromEntries(
                        details.map((d) => [d.name, String(f.get(d.name)).trim()]),
                      ),
                    },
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
                    className={`block space-y-1 text-sm font-bold ${d.name === "hours" || d.name === "address" ? "md:col-span-2" : ""}`}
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
            )
          }
          banners={
            !API_URL ? (
              needsApi("Homepage banners")
            ) : (
              <>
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
            )
          }
        />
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
