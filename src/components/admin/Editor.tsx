"use client";
import { useState } from "react";
import { Pencil, Plus, Search } from "lucide-react";
import { useAdminAccess } from "@/hooks/useAdminAccess";
import { usePages, useSettled } from "@/hooks/usePages";
import { idOf, listRows, type Kind, type Row } from "@/lib/admin-settings";
import { lagosDay } from "@/lib/admin";
import { naira } from "@/lib/pricing";
import { input } from "@/components/ui";
import { AdminHead } from "./AdminHead";
import { DataTable, RowAction, type Column } from "./DataTable";
import { FilterTabs } from "./FilterTabs";
import { EditorPanel, roleName } from "./EditorPanel";
import { Pill } from "./Pill";

const nameOf = (kind: Kind, r: Row) =>
  String(
    kind === "categories"
      ? r.name
      : kind === "delivery"
        ? r.label
        : kind === "discounts"
          ? r.code
          : r.name || r.email,
  );

const date = (v: Row[string]) =>
  v
    ? new Date(String(v)).toLocaleDateString("en-NG", { dateStyle: "medium" })
    : "–";
const minimum = (r: Row) =>
  Number(r.minimum) ? naira(Number(r.minimum)) : "None";
const fee = (r: Row) => (Number(r.fee) ? naira(Number(r.fee)) : "Free");
const freeFrom = (r: Row) =>
  Number(r.fee) && r.freeFrom ? naira(Number(r.freeFrom)) : null;

function CodeStatus({ row: r }: { row: Row }) {
  const text = !r.active
    ? "Off"
    : r.lastDay && String(r.lastDay) < lagosDay(0)
      ? "Expired"
      : Number(r.used) >= Number(r.usageLimit)
        ? "Used up"
        : "Active";
  return <Pill on={text === "Active"}>{text}</Pill>;
}

const nums = "whitespace-nowrap tabular-nums";
const config: Record<
  Kind,
  {
    title: string;
    note: string;
    header: string;
    empty: string;
    columns: Column<Row>[];
    mobile: (row: Row) => React.ReactNode;
  }
> = {
  categories: {
    title: "Categories",
    note: "Hiding a category hides its products. The shop’s own category buttons are fixed in code.",
    header: "Category",
    empty: "No categories yet.",
    columns: [
      { key: "position", header: "Order", cell: (r) => String(r.position) },
      {
        key: "visible",
        header: "Status",
        cell: (r) => (
          <Pill on={!!r.visible}>{r.visible ? "Visible" : "Hidden"}</Pill>
        ),
      },
    ],
    mobile: (r) => (
      <div className="flex items-center justify-between gap-3">
        <span className="text-cocoa/70">Order {String(r.position)}</span>
        <Pill on={!!r.visible}>{r.visible ? "Visible" : "Hidden"}</Pill>
      </div>
    ),
  },
  delivery: {
    title: "Delivery",
    note: "New fees apply to new orders only.",
    header: "Method",
    empty: "No delivery methods yet.",
    columns: [
      { key: "eta", header: "Time estimate", cell: (r) => String(r.eta) },
      {
        key: "active",
        header: "Status",
        cell: (r) => (
          <Pill on={!!r.active}>{r.active ? "Offered" : "Not offered"}</Pill>
        ),
      },
      {
        key: "freeFrom",
        header: "Free from",
        align: "right",
        cell: (r) => freeFrom(r) ?? <span className="text-cocoa/60">–</span>,
        className: nums,
      },
      {
        key: "fee",
        header: "Fee",
        align: "right",
        cell: fee,
        className: nums,
      },
    ],
    mobile: (r) => (
      <div className="flex items-center justify-between gap-3">
        <span className="text-cocoa/70">
          {fee(r)}
          {freeFrom(r) && `, free from ${freeFrom(r)}`} · {String(r.eta)}
        </span>
        <Pill on={!!r.active}>{r.active ? "Offered" : "Not offered"}</Pill>
      </div>
    ),
  },
  discounts: {
    title: "Discounts",
    note: "Percentage codes that customers enter at checkout.",
    header: "Code",
    empty: "No discount codes yet.",
    columns: [
      {
        key: "percent",
        header: "Discount",
        cell: (r) => `${r.percent}% off`,
        className: nums,
      },
      {
        key: "minimum",
        header: "Minimum order",
        cell: minimum,
        className: nums,
      },
      {
        key: "lastDay",
        header: "Last day",
        cell: (r) =>
          r.lastDay ? (
            date(r.lastDay)
          ) : (
            <span className="text-cocoa/60">–</span>
          ),
        className: "whitespace-nowrap max-lg:hidden",
      },
      {
        key: "used",
        header: "Used",
        cell: (r) => `${r.used} of ${r.usageLimit}`,
        className: nums,
      },
      {
        key: "active",
        header: "Status",
        cell: (r) => <CodeStatus row={r} />,
      },
    ],
    mobile: (r) => (
      <div className="flex items-center justify-between gap-3">
        <span className="text-cocoa/70">
          {String(r.percent)}% off · used {String(r.used)} of{" "}
          {String(r.usageLimit)}
        </span>
        <CodeStatus row={r} />
      </div>
    ),
  },
  staff: {
    title: "Staff and roles",
    note: "To add someone to your team, find them under All accounts and give them a role. Only a Super Admin can do this.",
    header: "Name",
    empty: "No account matches that email.",
    columns: [
      {
        key: "email",
        header: "Email",
        cell: (r) => <span className="break-all">{String(r.email)}</span>,
      },
      {
        key: "createdAt",
        header: "Joined",
        cell: (r) => date(r.createdAt),
        className: "whitespace-nowrap max-lg:hidden",
      },
      {
        key: "role",
        header: "Role",
        cell: (r) => (
          <Pill on={r.role !== "CUSTOMER"}>{roleName(String(r.role))}</Pill>
        ),
      },
    ],
    mobile: (r) => (
      <div className="space-y-1.5">
        <p className="break-all text-cocoa/70">{String(r.email)}</p>
        <Pill on={r.role !== "CUSTOMER"}>{roleName(String(r.role))}</Pill>
      </div>
    ),
  },
};

export function Editor({ kind }: { kind: Kind }) {
  const c = config[kind];
  const { me } = useAdminAccess();
  const [q, setQ] = useState("");
  const [scope, setScope] = useState("team");
  const [open, setOpen] = useState<Row | "new" | null>(null);
  const search = useSettled(q.trim());
  const { list, rows, pager } = usePages<Row>(
    [kind, search, scope],
    (page, limit) =>
      listRows(kind, { q: search, team: scope === "team", page, limit }),
  );
  const canEdit = kind !== "staff" || me.data?.role === "SUPER_ADMIN";
  const id = (r: Row) => idOf(kind, r);

  return (
    <>
      <AdminHead title={c.title} note={c.note}>
        {kind === "staff" && (
          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-cocoa/60"
              aria-hidden
            />
            <input
              type="search"
              aria-label="Search by email"
              placeholder="Search by email"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className={`${input} pl-10`}
            />
          </div>
        )}
        {kind === "discounts" && (
          <button
            type="button"
            onClick={() => setOpen("new")}
            className="btn min-h-12 bg-pink text-white hover:bg-pink/90"
          >
            <Plus className="size-4" aria-hidden />
            Add code
          </button>
        )}
      </AdminHead>
      {kind === "staff" && (
        <FilterTabs
          label="Which accounts"
          value={scope}
          onChange={setScope}
          tabs={[
            { id: "team", label: "Your team" },
            { id: "all", label: "All accounts" },
          ]}
        />
      )}
      <DataTable
        label={c.title}
        rows={rows}
        columns={[
          { key: "name", header: c.header, cell: (r) => nameOf(kind, r) },
          ...c.columns,
        ]}
        rowKey={id}
        onOpen={canEdit ? setOpen : undefined}
        actions={
          canEdit
            ? (r) => (
                <RowAction
                  label={`Edit ${nameOf(kind, r)}`}
                  icon={Pencil}
                  onClick={() => setOpen(r)}
                />
              )
            : undefined
        }
        selected={open && open !== "new" ? id(open) : null}
        pending={list.isPending}
        error={list.data ? null : list.error}
        empty={c.empty}
        mobile={c.mobile}
        pager={pager}
      />
      {open && (
        <EditorPanel
          key={open === "new" ? "new" : id(open)}
          kind={kind}
          row={open === "new" ? undefined : open}
          title={open === "new" ? "New discount code" : nameOf(kind, open)}
          own={open !== "new" && open.email === me.data?.email}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}
