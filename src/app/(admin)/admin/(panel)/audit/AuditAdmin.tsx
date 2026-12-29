"use client";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api, API_URL } from "@/lib/api";
import { AdminHead, ListState } from "@/components/admin/AdminHead";
import { card } from "@/components/ui";

type Entry = {
  id: string;
  actorEmail: string;
  action: string;
  details: object;
  createdAt: string;
};

export function AuditAdmin() {
  const [page, setPage] = useState(1);
  const logs = useQuery({
    queryKey: ["audit", page],
    queryFn: () => api<Entry[]>(`/audit-logs?page=${page}`),
    enabled: !!API_URL,
  });

  return (
    <>
      <AdminHead
        title="Activity log"
        note={
          API_URL
            ? "Changes made by staff, newest first."
            : "Connect the API to see staff activity."
        }
      />
      <ListState
        pending={logs.isLoading}
        error={logs.error}
        empty={logs.data?.data.length === 0 && "No activity yet."}
      />
      {logs.data?.data.map((e) => (
        <details key={e.id} className={card}>
          <summary className="cursor-pointer text-sm break-words">
            <b>{e.actorEmail}</b> · {e.action.replace("/api/v1", "")} ·{" "}
            <span className="text-cocoa/65">
              {new Date(e.createdAt).toLocaleString("en-NG")}
            </span>
          </summary>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-stone p-3 text-xs">
            {JSON.stringify(e.details, null, 2)}
          </pre>
        </details>
      ))}
      <div className="flex gap-2">
        {page > 1 && (
          <button
            type="button"
            className="btn border border-cocoa/15 bg-white"
            onClick={() => setPage(page - 1)}
          >
            Newer
          </button>
        )}
        {page < (logs.data?.meta?.totalPages ?? 1) && (
          <button
            type="button"
            className="btn border border-cocoa/15 bg-white"
            onClick={() => setPage(page + 1)}
          >
            Older
          </button>
        )}
      </div>
    </>
  );
}
