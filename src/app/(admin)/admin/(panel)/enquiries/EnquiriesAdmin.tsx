"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Check, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import {
  getEnquiry,
  listEnquiries,
  setHandled,
  type Enquiry,
  type EnquiryTab,
} from "@/lib/enquiries";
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
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(params.get("enquiry"));

  const list = useQuery({
    queryKey: ["enquiries", tab, page],
    queryFn: () => listEnquiries(tab, page),
    placeholderData: keepPreviousData,
  });
  // Loaded by itself, so a link works for an enquiry on any page or tab.
  const one = useQuery({
    queryKey: ["enquiries", "one", open],
    queryFn: () => getEnquiry(open!),
    enabled: !!open,
    retry: false,
    placeholderData: () => list.data?.data.find((e) => e.id === open),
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

  // Handling the last row of the last page leaves that page empty, so step back to one that exists.
  const pages = list.data?.meta?.totalPages ?? 1;
  if (!list.isPlaceholderData && page > pages) setPage(pages);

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
          setPage(1);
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
        rows={list.data?.data ?? []}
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
        pager={{
          page: list.data?.meta?.page ?? page,
          size: list.data?.meta?.limit ?? 20,
          total: list.data?.meta?.total ?? 0,
          onPage: (next) => {
            setPage(next);
            window.scrollTo({ top: 0 });
          },
        }}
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
