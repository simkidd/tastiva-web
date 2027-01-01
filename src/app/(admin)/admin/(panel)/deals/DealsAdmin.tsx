"use client";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Archive, ArchiveRestore, Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { getCartItemImage } from "@/lib/catalog";
import { adminDeals, setDealArchived, type AdminDeal } from "@/lib/deals";
import { naira } from "@/lib/pricing";
import { AdminHead } from "@/components/admin/AdminHead";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import {
  DataTable,
  RowAction,
  type Column,
} from "@/components/admin/DataTable";
import { FilterTabs } from "@/components/admin/FilterTabs";
import { Pill } from "@/components/admin/Pill";
import { ProductName } from "@/components/admin/ProductName";
import { DealPanel } from "./DealPanel";

const none = <span className="text-cocoa/60">–</span>;
const status = (d: AdminDeal) => (
  <Pill on={d.active && !d.archived}>
    {d.archived ? "Archived" : d.active ? "Shown" : "Hidden"}
  </Pill>
);
const columns: Column<AdminDeal>[] = [
  {
    key: "name",
    header: "Deal",
    cell: (d) => (
      <ProductName name={d.name} image={d.image ?? getCartItemImage(d.slug)} />
    ),
  },
  {
    key: "contents",
    header: "What’s inside",
    cell: (d) => d.contents || none,
    className: "max-lg:hidden",
  },
  { key: "badge", header: "Label", cell: (d) => d.badge || none },
  { key: "position", header: "Order", cell: (d) => d.position },
  { key: "status", header: "Status", cell: status },
  {
    key: "price",
    header: "Price",
    align: "right",
    cell: (d) => <b className="tabular-nums">{naira(d.price)}</b>,
  },
];

export function DealsAdmin() {
  const client = useQueryClient();
  const [tab, setTab] = useState("DEAL");
  const [open, setOpen] = useState<AdminDeal | "new" | null>(null);
  const [moving, setMoving] = useState<AdminDeal | null>(null);
  const deals = useQuery({ queryKey: ["admin-deals"], queryFn: adminDeals });
  const inTab = (id: string) =>
    (deals.data ?? []).filter((d) =>
      id === "archived" ? d.archived : !d.archived && d.kind === id,
    );

  return (
    <>
      <AdminHead
        title="Deals"
        note="The deals and party boxes on the homepage. New prices apply to new orders only."
      >
        <button
          type="button"
          onClick={() => setOpen("new")}
          className="btn min-h-12 bg-pink text-white hover:bg-pink/90"
        >
          <Plus className="size-4" aria-hidden />
          Add deal
        </button>
      </AdminHead>
      <FilterTabs
        label="Filter deals"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "DEAL", label: "Deals" },
          { id: "PARTY", label: "Party boxes" },
          { id: "archived", label: "Archived" },
        ].map((t) => ({ ...t, count: inTab(t.id).length }))}
      />
      <DataTable
        key={tab}
        label="Deals"
        rows={inTab(tab)}
        columns={columns}
        rowKey={(d) => d.slug}
        onOpen={tab === "archived" ? undefined : setOpen}
        selected={open && open !== "new" ? open.slug : null}
        actions={(d) =>
          d.archived ? (
            <RowAction
              label={`Restore ${d.name}`}
              icon={ArchiveRestore}
              onClick={() => setMoving(d)}
            />
          ) : (
            <>
              <RowAction
                label={`Edit ${d.name}`}
                icon={Pencil}
                onClick={() => setOpen(d)}
              />
              <RowAction
                label={`Archive ${d.name}`}
                icon={Archive}
                onClick={() => setMoving(d)}
              />
            </>
          )
        }
        pending={deals.isPending}
        error={deals.data ? null : deals.error}
        empty={tab === "archived" ? "Nothing archived." : "Nothing here yet."}
        mobile={(d) => (
          <div className="flex items-center justify-between gap-3 pl-14">
            <b className="tabular-nums">{naira(d.price)}</b>
            {status(d)}
          </div>
        )}
      />
      {open && (
        <DealPanel
          key={open === "new" ? "new" : open.slug}
          deal={open === "new" ? undefined : open}
          kind={tab === "PARTY" ? "PARTY" : "DEAL"}
          onSaved={(kind) => setTab(kind)}
          onClose={() => setOpen(null)}
        />
      )}
      {moving && (
        <ConfirmDialog
          title={`${moving.archived ? "Restore" : "Archive"} ${moving.name}?`}
          confirm={moving.archived ? "Restore deal" : "Archive deal"}
          cancel={moving.archived ? "Keep it archived" : "Keep it"}
          onClose={() => setMoving(null)}
          onConfirm={async () => {
            await setDealArchived(moving.slug, !moving.archived);
            toast.success(
              `${moving.name} ${moving.archived ? "restored" : "archived"}`,
            );
            void client.invalidateQueries({ queryKey: ["admin-deals"] });
          }}
        >
          {!moving.archived
            ? "It will leave the homepage and can’t be ordered. You can bring it back later from the Archived tab."
            : moving.active
              ? "Customers will see it on the homepage again and can order it."
              : "It will return to the list, still hidden from the homepage."}
        </ConfirmDialog>
      )}
    </>
  );
}
