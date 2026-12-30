"use client";
import { useState } from "react";
import { api, API_URL } from "@/lib/api";
import { AdminHead } from "@/components/admin/AdminHead";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { usePages } from "@/hooks/usePages";
import { SidePanel } from "@/components/admin/SidePanel";
import { describe, facts, type Entry } from "./describe";

const when = (e: Entry) =>
  new Date(e.createdAt).toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  });

const columns: Column<Entry>[] = [
  {
    key: "what",
    header: "What happened",
    cell: (e) => <span className="break-words">{describe(e)}</span>,
  },
  {
    key: "who",
    header: "Who",
    cell: (e) => <span className="break-all">{e.actorEmail}</span>,
  },
  {
    key: "when",
    header: "When",
    cell: when,
    className: "whitespace-nowrap text-cocoa/70",
  },
];

export function AuditAdmin() {
  const [open, setOpen] = useState<Entry | null>(null);
  const { list, rows, pager } = usePages<Entry>(
    ["audit"],
    async (page, limit) =>
      API_URL
        ? api<Entry[]>(`/audit-logs?page=${page}&limit=${limit}`)
        : { data: [] },
  );

  return (
    <>
      <AdminHead
        title="Activity log"
        note="Changes made by staff, newest first."
      />
      <DataTable
        label="Activity"
        rows={rows}
        columns={columns}
        rowKey={(e) => e.id}
        onOpen={setOpen}
        selected={open?.id}
        pending={list.isPending}
        error={list.data ? null : list.error}
        empty={
          API_URL
            ? "No activity yet."
            : "Connect the API to see staff activity."
        }
        pager={pager}
        mobile={(e) => (
          <p className="text-xs break-words text-cocoa/70">
            {e.actorEmail} · {when(e)}
          </p>
        )}
      />
      {open && (
        <SidePanel
          title="Activity"
          note={when(open)}
          onClose={() => setOpen(null)}
        >
          <div className="space-y-6 text-sm">
            <p>
              <b className="block text-base break-words">{describe(open)}</b>
              <span className="break-all text-cocoa/70">{open.actorEmail}</span>
            </p>
            {facts(open).length > 0 && (
              <dl className="divide-y divide-cocoa/10 border-y border-cocoa/10">
                {facts(open).map(([label, value]) => (
                  <div key={label} className="py-3">
                    <dt className="text-cocoa/70">{label}</dt>
                    <dd className="mt-0.5 font-bold break-words whitespace-pre-wrap">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </SidePanel>
      )}
    </>
  );
}
