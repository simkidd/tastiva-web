"use client";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { roles } from "@/lib/admin";
import {
  addDiscount,
  idOf,
  updateRow,
  type Kind,
  type Row,
} from "@/lib/admin-settings";
import { naira } from "@/lib/pricing";
import { input } from "@/components/ui";
import { ConfirmDialog } from "./ConfirmDialog";
import { navGroups } from "./nav";
import { SidePanel } from "./SidePanel";

type Field = {
  name: string;
  label: string;
  type: "text" | "number" | "checkbox" | "date";
  /** Can be left empty, which is stored as null. */
  optional?: boolean;
  help?: string;
  props?: React.InputHTMLAttributes<HTMLInputElement>;
};

const lastDay: Field = {
  name: "lastDay",
  label: "Last day, optional",
  type: "date",
  optional: true,
  help: "The code works until the end of this day. Leave it empty for no end date.",
};

const fields: Record<Exclude<Kind, "staff"> | "newDiscount", Field[]> = {
  categories: [
    {
      name: "name",
      label: "Name",
      type: "text",
      props: { minLength: 2, maxLength: 40 },
    },
    {
      name: "position",
      label: "Order",
      type: "number",
      help: "Lower numbers come first in product lists.",
      props: { min: 0 },
    },
    {
      name: "visible",
      label: "Visible in the shop",
      type: "checkbox",
      help: "Hiding a category also hides its products.",
    },
  ],
  delivery: [
    {
      name: "fee",
      label: "Fee (₦)",
      type: "number",
      help: "Use 0 for free.",
      props: { min: 0 },
    },
    {
      name: "freeFrom",
      label: "Free delivery from (₦), optional",
      type: "number",
      optional: true,
      help: "Orders of this amount or more, after any discount, pay no fee. Leave it empty to always charge the fee.",
      props: { min: 1 },
    },
    {
      name: "eta",
      label: "Time estimate",
      type: "text",
      help: "Customers see this at checkout, such as “Same day”.",
      props: { maxLength: 80 },
    },
    { name: "active", label: "Offer this at checkout", type: "checkbox" },
  ],
  discounts: [
    {
      name: "active",
      label: "Customers can use this code",
      type: "checkbox",
    },
    {
      ...lastDay,
      help: `${lastDay.help} The other details are fixed. To change them, switch this code off and add a new one.`,
    },
  ],
  newDiscount: [
    {
      name: "code",
      label: "Code",
      type: "text",
      help: "3 to 30 letters and numbers, without spaces.",
      props: {
        pattern: "\\s*[A-Za-z0-9]{3,30}\\s*",
        title: "Use 3 to 30 letters and numbers, without spaces",
        autoCapitalize: "characters",
        autoComplete: "off",
        spellCheck: false,
      },
    },
    {
      name: "percent",
      label: "Percent off",
      type: "number",
      props: { min: 1, max: 90 },
    },
    {
      name: "minimum",
      label: "Minimum order (₦)",
      type: "number",
      help: "Use 0 for no minimum.",
      props: { min: 0 },
    },
    {
      name: "usageLimit",
      label: "Total uses",
      type: "number",
      help: "The code stops working after this many orders.",
      props: { min: 1 },
    },
    lastDay,
  ],
};

export const roleName = (role: string) =>
  role
    .toLowerCase()
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

/** The sidebar pages a role can open, so this always matches the real access. */
const access = (role: string) =>
  navGroups
    .flatMap((g) => g.items)
    .filter((i) => roles[role]?.includes(i.section))
    .map((i) => i.label)
    .join(", ") || "Shop only, no admin access";

const read = (form: HTMLFormElement, list: Field[]): Row => {
  const f = new FormData(form);
  return Object.fromEntries(
    list.map((x) => [
      x.name,
      x.type === "checkbox"
        ? f.has(x.name)
        : x.optional && !f.get(x.name)
          ? null
          : x.type === "number"
            ? Number(f.get(x.name))
            : String(f.get(x.name)).trim(),
    ]),
  );
};

function Inputs({ list, row }: { list: Field[]; row?: Row }) {
  return list.map((f, i) => {
    const help = f.help && (
      <p id={`${f.name}-help`} className="text-cocoa/70">
        {f.help}
      </p>
    );
    const shared = {
      name: f.name,
      "aria-describedby": f.help ? `${f.name}-help` : undefined,
      "data-autofocus": i === 0 ? true : undefined,
    };
    return f.type === "checkbox" ? (
      <div key={f.name} className="space-y-1">
        <label className="flex min-h-11 cursor-pointer items-center gap-3 font-bold">
          <input
            {...shared}
            type="checkbox"
            defaultChecked={!!row?.[f.name]}
            className="size-5 accent-pink"
          />
          {f.label}
        </label>
        {help}
      </div>
    ) : (
      <div key={f.name} className="space-y-1">
        <label className="block space-y-1 font-bold">
          <span>{f.label}</span>
          <input
            {...shared}
            {...f.props}
            type={f.type}
            required={!f.optional}
            defaultValue={String(row?.[f.name] ?? "")}
            className={input}
          />
        </label>
        {help}
      </div>
    );
  });
}

/** Edits one settings row, or adds a discount code when there is no row. */
export function EditorPanel({
  kind,
  row,
  title,
  own,
  onClose,
}: {
  kind: Kind;
  row?: Row;
  title: string;
  /** The signed-in person's own account. */
  own: boolean;
  onClose: () => void;
}) {
  const client = useQueryClient();
  const [role, setRole] = useState(String(row?.role ?? ""));
  const [asking, setAsking] = useState(false);
  const save = useMutation({
    mutationFn: (v: Row) =>
      row
        ? updateRow(kind, idOf(kind, row), v)
        : addDiscount({ ...v, code: String(v.code).toUpperCase() }),
    onSuccess: () => {
      toast.success(row ? `${title} saved` : "Code added");
      onClose();
      void client.invalidateQueries({ queryKey: [kind] });
    },
  });
  const locked = kind === "staff" && own;
  const list = kind === "staff" ? [] : row ? fields[kind] : fields.newDiscount;

  return (
    <SidePanel
      title={title}
      note={
        kind === "staff" && (
          <span className="break-all">{String(row?.email)}</span>
        )
      }
      onClose={onClose}
      footer={
        !locked && (
          <>
            {save.isError && !asking && (
              <p role="alert" className="mb-3 text-sm font-bold text-pink">
                {save.error.message}
              </p>
            )}
            <button
              form="settings-form"
              disabled={
                save.isPending || (kind === "staff" && role === row?.role)
              }
              className="btn w-full bg-pink text-white hover:bg-pink/90"
            >
              {save.isPending
                ? "Saving…"
                : kind === "staff"
                  ? "Change role"
                  : row
                    ? "Save changes"
                    : "Add code"}
            </button>
          </>
        )
      }
    >
      <form
        id="settings-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (kind === "staff") setAsking(true);
          else save.mutate(read(e.currentTarget, list));
        }}
        className="space-y-5 text-sm"
      >
        {kind === "discounts" && row && (
          <dl className="space-y-2">
            {[
              ["Discount", `${row.percent}% off`],
              [
                "Minimum order",
                Number(row.minimum) ? naira(Number(row.minimum)) : "None",
              ],
              ["Used", `${row.used} of ${row.usageLimit}`],
            ].map(([term, value]) => (
              <div key={term} className="flex justify-between gap-3">
                <dt className="text-cocoa/70">{term}</dt>
                <dd className="font-bold">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {locked && (
          <p className="rounded-xl bg-stone p-3">
            This is your own account. Another Super Admin has to change your
            role.
          </p>
        )}
        {kind === "staff" ? (
          <fieldset disabled={locked} className="space-y-1">
            <legend className="mb-1 font-bold">Role</legend>
            {["CUSTOMER", ...Object.keys(roles)].map((r) => (
              <label
                key={r}
                className={`flex gap-3 rounded-xl border p-3 ${role === r ? "border-cocoa" : "border-transparent"} ${locked ? "" : "cursor-pointer hover:bg-stone"}`}
              >
                <input
                  type="radio"
                  name="role"
                  value={r}
                  checked={role === r}
                  onChange={() => setRole(r)}
                  className="mt-0.5 size-4.5 shrink-0 accent-pink"
                />
                <span>
                  <b className="block">{roleName(r)}</b>
                  <span className="text-cocoa/70">{access(r)}</span>
                </span>
              </label>
            ))}
          </fieldset>
        ) : (
          <Inputs list={list} row={row} />
        )}
      </form>
      {asking && (
        <ConfirmDialog
          title="Change this role?"
          confirm="Change role"
          onClose={() => setAsking(false)}
          onConfirm={() => save.mutateAsync({ role })}
        >
          <b className="break-all">{String(row?.email)}</b> will change from{" "}
          {roleName(String(row?.role))} to <b>{roleName(role)}</b>.
          {role !== "CUSTOMER" &&
            " They must have confirmed their email address first."}
        </ConfirmDialog>
      )}
    </SidePanel>
  );
}
