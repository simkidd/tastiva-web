"use client";
import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { useAdminAccess } from "@/hooks/useAdminAccess";
import {
  addDiscount,
  idOf,
  listRows,
  updateRow,
  type Kind,
  type Row,
} from "@/lib/admin-settings";
import { AdminHead, ListState } from "./AdminHead";
import { card, input } from "@/components/ui";

type Field = {
  name: string;
  label: string;
  type: "text" | "number" | "checkbox" | "select";
  options?: string[];
  min?: number;
  max?: number;
};
const text = (name: string, label: string): Field => ({
  name,
  label,
  type: "text",
});
const num = (name: string, label: string, min = 0, max?: number): Field => ({
  name,
  label,
  type: "number",
  min,
  max,
});
const check = (name: string, label: string): Field => ({
  name,
  label,
  type: "checkbox",
});

const config: Record<
  Kind,
  { title: string; note: string; heading: string; fields: Field[] }
> = {
  categories: {
    title: "Categories",
    note: "Hiding a category hides its products. The shop’s own category buttons are fixed in code.",
    heading: "slug",
    fields: [
      text("name", "Name"),
      num("position", "Order"),
      check("visible", "Visible"),
    ],
  },
  delivery: {
    title: "Delivery",
    note: "New fees apply to new orders only.",
    heading: "label",
    fields: [
      num("fee", "Fee (₦)"),
      text("eta", "Time estimate"),
      check("active", "Offered"),
    ],
  },
  discounts: {
    title: "Discounts",
    note: "Percentage codes. Switch one off to stop new uses.",
    heading: "code",
    fields: [check("active", "Active")],
  },
  staff: {
    title: "Staff and roles",
    note: "Only a Super Admin can change roles, and not their own. The person must have confirmed their email.",
    heading: "email",
    fields: [
      {
        name: "role",
        label: "Role",
        type: "select",
        options: [
          "CUSTOMER",
          "SUPER_ADMIN",
          "BUSINESS_ADMIN",
          "STORE_MANAGER",
          "INVENTORY_MANAGER",
          "ORDER_MANAGER",
          "CUSTOMER_SUPPORT",
        ],
      },
    ],
  },
};
const newDiscount = [
  text("code", "Code"),
  num("percent", "Percent off", 1, 90),
  num("minimum", "Minimum order (₦)"),
  num("usageLimit", "Total uses", 1),
];

const values = (form: HTMLFormElement, fields: Field[]): Row => {
  const f = new FormData(form);
  return Object.fromEntries(
    fields.map((x) => [
      x.name,
      x.type === "checkbox"
        ? f.has(x.name)
        : x.type === "number"
          ? Number(f.get(x.name))
          : String(f.get(x.name)).trim(),
    ]),
  );
};

function Inputs({ fields, row }: { fields: Field[]; row?: Row }) {
  return fields.map((f) =>
    f.type === "checkbox" ? (
      <label
        key={f.name}
        className="flex min-h-12 items-center gap-2 text-sm font-bold"
      >
        <input
          name={f.name}
          type="checkbox"
          defaultChecked={!!row?.[f.name]}
          className="size-5 accent-pink"
        />{" "}
        {f.label}
      </label>
    ) : (
      <label key={f.name} className="block space-y-1 text-sm font-bold">
        <span className="block">{f.label}</span>
        {f.type === "select" ? (
          <select
            name={f.name}
            defaultValue={String(row?.[f.name] ?? "")}
            className={input}
          >
            {f.options?.map((o) => (
              <option key={o} value={o}>
                {o.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        ) : (
          <input
            name={f.name}
            type={f.type}
            min={f.min}
            max={f.max}
            required
            defaultValue={row ? String(row[f.name]) : ""}
            className={`${input} max-w-48`}
          />
        )}
      </label>
    ),
  );
}

export function Editor({ kind }: { kind: Kind }) {
  const c = config[kind];
  const client = useQueryClient();
  const { me } = useAdminAccess();
  const [q, setQ] = useState("");
  const rows = useQuery({
    queryKey: [kind, q],
    queryFn: () => listRows(kind, q.trim()),
    placeholderData: keepPreviousData,
  });
  const run = async (task: () => Promise<void>) => {
    try {
      await task();
      toast.success("Saved");
      await client.invalidateQueries({ queryKey: [kind] });
    } catch (e) {
      toast.error((e as Error).message);
    }
  };
  const canSave = (r: Row) =>
    kind !== "staff" ||
    (me.data?.role === "SUPER_ADMIN" && r.email !== me.data.email);

  return (
    <>
      <AdminHead title={c.title} note={c.note} />
      {kind === "staff" && (
        <input
          aria-label="Search by email"
          placeholder="Search by email"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className={`${input} sm:max-w-xs`}
        />
      )}
      {kind === "discounts" && (
        <form
          className={`${card} flex flex-wrap items-end gap-3`}
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const v = values(form, newDiscount);
            void run(async () => {
              await addDiscount({ ...v, code: String(v.code).toUpperCase() });
              form.reset();
            });
          }}
        >
          <Inputs fields={newDiscount} />
          <button className="btn btn-lg bg-pink text-white hover:bg-pink/90">
            Add code
          </button>
        </form>
      )}
      <ListState
        pending={rows.isPending}
        error={rows.error}
        empty={rows.data?.length === 0 && "Nothing found."}
      />
      {rows.data?.map((r) => (
        <form
          key={idOf(kind, r) + JSON.stringify(r)}
          className={`${card} flex flex-wrap items-end gap-3`}
          onSubmit={(e) => {
            e.preventDefault();
            const v = values(e.currentTarget, c.fields);
            if (
              kind !== "staff" ||
              confirm(
                `Change ${r.email} to ${String(v.role).replaceAll("_", " ")}?`,
              )
            )
              void run(() => updateRow(kind, idOf(kind, r), v));
          }}
        >
          <p
            className={`min-w-40 flex-1 self-center font-bold break-words ${kind === "categories" ? "capitalize" : ""}`}
          >
            {String(r[c.heading])}
            {kind === "discounts" && (
              <span className="block text-xs font-normal text-cocoa/65">
                {String(r.percent)}% off · used {String(r.used)} of{" "}
                {String(r.usageLimit)}
              </span>
            )}
          </p>
          {canSave(r) ? (
            <>
              <Inputs fields={c.fields} row={r} />
              <button
                aria-label={`Save ${String(r[c.heading])}`}
                className="btn btn-lg bg-cocoa text-white hover:bg-cocoa/90"
              >
                Save
              </button>
            </>
          ) : (
            <p className="text-sm font-bold text-cocoa/65">
              {String(r.role).replaceAll("_", " ")}
            </p>
          )}
        </form>
      ))}
    </>
  );
}
