"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import {
  getEnquiry,
  listEnquiries,
  setHandled,
  type Enquiry,
  type EnquiryTab,
} from "@/lib/enquiries";
import { usePages } from "@/hooks/usePages";
import { AdminHead } from "@/components/admin/AdminHead";
import {
  DataTable,
  RowAction,
  type Column,
} from "@/components/admin/DataTable";
import { FilterTabs } from "@/components/admin/FilterTabs";
import { EnquiryPanel, EnquiryStatus } from "./EnquiryPanel";

const tabs: { id: EnquiryTab; label: string }[] = [
  { id: "new", label: "New" },
  { id: "handled", label: "Handled" },
  { id: "all", label: "All" },
];

const sent = (e: Enquiry) =>
  new Date(e.createdAt).toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });

const columns: Column<Enquiry>[] = [
  { key: "name", header: "From", cell: (e) => e.name },
  {
    key: "topic",
    header: "About",
    cell: (e) => e.topic,
    className: "whitespace-nowrap",
  },
  {
    key: "message",
    header: "Message",
    cell: (e) => <span className="line-clamp-1 break-all">{e.message}</span>,
    className: "w-1/3 text-cocoa/70 max-lg:hidden",
  },
  {
    key: "sent",
    header: "Sent",
    cell: sent,
    className: "whitespace-nowrap text-cocoa/70",
  },
  {
    key: "status",
    header: "Status",
    cell: (e) => <EnquiryStatus enquiry={e} />,
  },
];

export function EnquiriesAdmin() {
  const params = useSearchParams();
  const client = useQueryClient();
  const [tab, setTab] = useState<EnquiryTab>(
    tabs.find((t) => t.id === params.get("tab"))?.id ?? "new",
  );
  const [open, setOpen] = useState(params.get("enquiry"));

  const { list, rows, pager } = usePages<Enquiry>(
    ["enquiries", tab],
    (page, limit) => listEnquiries(tab, page, limit),
  );
  // Loaded by itself, so a link works for an enquiry on any page or tab.
  const one = useQuery({
    queryKey: ["enquiries", "one", open],
    queryFn: () => getEnquiry(open!),
    enabled: !!open,
    retry: false,
    placeholderData: () => rows.find((e) => e.id === open),
  });
  const refresh = () => client.invalidateQueries({ queryKey: ["enquiries"] });
  const mark = useMutation({
    mutationFn: (e: Enquiry) => setHandled(e.id, !e.handledAt),
    onSuccess: (_, e) =>
      toast.success(e.handledAt ? "Marked as new" : "Marked as handled"),
    onError: (e) => toast.error(e.message),
    onSettled: refresh,
  });

  const show = (nextTab: EnquiryTab, id: string | null) => {
    setOpen(id);
    const query = new URLSearchParams();
    if (nextTab !== "new") query.set("tab", nextTab);
    if (id) query.set("enquiry", id);
    window.history.replaceState(
      null,
      "",
      `/admin/enquiries${query.size ? `?${query}` : ""}`,
    );
  };

  return (
    <>
      <AdminHead
        title="Enquiries"
        note="Messages from the contact page and bespoke order requests, newest first."
      />
      <FilterTabs
        label="Filter by status"
        value={tab}
        onChange={(id) => {
          const next = id as EnquiryTab;
          setTab(next);
          show(next, null);
        }}
        tabs={tabs}
      />
      {one.error && (
        <p role="alert" className="text-sm font-bold text-pink">
          {one.error.message}
        </p>
      )}
      <DataTable
        label="Enquiries"
        rows={rows}
        columns={columns}
        rowKey={(e) => e.id}
        onOpen={(e) => show(tab, e.id)}
        selected={open}
        pending={list.isPending}
        error={list.data ? null : list.error}
        empty={
          tab === "new"
            ? "No new enquiries."
            : tab === "handled"
              ? "Nothing handled yet."
              : "No enquiries yet."
        }
        actions={(e) => (
          <RowAction
            label={`Mark ${e.name}’s enquiry as ${e.handledAt ? "new" : "handled"}`}
            icon={e.handledAt ? RotateCcw : Check}
            onClick={() => !mark.isPending && mark.mutate(e)}
          />
        )}
        pager={pager}
        mobile={(e) => (
          <>
            <p className="line-clamp-2 break-words text-cocoa/70">
              {e.message}
            </p>
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-cocoa/70">
                {e.topic} · {sent(e)}
              </span>
              <EnquiryStatus enquiry={e} />
            </div>
          </>
        )}
      />
      {open && one.data && (
        <EnquiryPanel
          key={one.data.id}
          enquiry={one.data}
          onChanged={refresh}
          onClose={() => show(tab, null)}
        />
      )}
    </>
  );
}
