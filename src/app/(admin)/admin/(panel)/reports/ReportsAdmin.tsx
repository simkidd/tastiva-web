"use client";
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { lagosDay, salesReport, type SalesDay } from "@/lib/admin";
import { toCsv } from "@/lib/csv";
import { naira } from "@/lib/pricing";
import { daysBetween, salesPoints } from "@/lib/sales";
import { AdminHead } from "@/components/admin/AdminHead";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { SalesChart } from "@/components/admin/SalesChart";
import { card, input } from "@/components/ui";

const presets = [
  { label: "Last 7 days", from: () => lagosDay(6) },
  { label: "Last 30 days", from: () => lagosDay(29) },
  { label: "Last 90 days", from: () => lagosDay(89) },
  { label: "This month", from: () => `${lagosDay(0).slice(0, 8)}01` },
];

const day = (r: SalesDay) =>
  new Date(`${r.date}T12:00:00Z`).toLocaleDateString("en-NG", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
const columns: Column<SalesDay>[] = [
  { key: "date", header: "Day", cell: day },
  {
    key: "orders",
    header: "Orders",
    align: "right",
    cell: (r) => r.orders,
    className: "tabular-nums",
  },
  {
    key: "sales",
    header: "Sales",
    align: "right",
    cell: (r) => <b className="tabular-nums">{naira(r.sales)}</b>,
  },
];

export function ReportsAdmin() {
  const [from, setFrom] = useState(() => lagosDay(29));
  const [to, setTo] = useState(() => lagosDay(0));
  const problem =
    !from || !to
      ? "Choose both dates."
      : to < from
        ? "The end date is before the start date."
        : daysBetween(from, to) > 366
          ? "Choose a range of up to one year."
          : "";
  const report = useQuery({
    queryKey: ["sales", from, to],
    queryFn: () => salesReport(from, to),
    enabled: !problem,
    placeholderData: keepPreviousData,
  });
  const rows = (!problem && report.data) || [];
  const sales = rows.reduce((n, r) => n + r.sales, 0);
  const orders = rows.reduce((n, r) => n + r.orders, 0);
  const chart = problem ? null : salesPoints(rows, from, to);

  const download = () => {
    const csv = toCsv([
      ["Date", "Orders", "Sales (NGN)"],
      ...rows.map((r) => [r.date, r.orders, r.sales]),
    ]);
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    Object.assign(document.createElement("a"), {
      href: url,
      download: `tastiva-sales-${from}-to-${to}.csv`,
    }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <AdminHead
        title="Sales report"
        note="Paid or completed orders, not counting cancelled ones, by the day they were placed."
      >
        <button
          type="button"
          disabled={!rows.length || report.isPlaceholderData}
          onClick={download}
          className="btn min-h-12 bg-cocoa text-white hover:bg-cocoa/90"
        >
          <Download className="size-4" aria-hidden />
          Export CSV
        </button>
      </AdminHead>

      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <div role="group" aria-label="Period" className="flex flex-wrap gap-2">
          {presets.map((p) => {
            const active = to === lagosDay(0) && from === p.from();
            return (
              <button
                key={p.label}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setFrom(p.from());
                  setTo(lagosDay(0));
                }}
                className={`btn min-h-12 border px-4 ${active ? "border-cocoa bg-cocoa text-white" : "border-cocoa/15 bg-white hover:border-cocoa"}`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["From", from, setFrom],
              ["To", to, setTo],
            ] as const
          ).map(([label, value, set]) => (
            <label key={label} className="block space-y-1 text-sm font-bold">
              <span className="block">{label}</span>
              <input
                type="date"
                value={value}
                max={lagosDay(0)}
                onChange={(e) => set(e.target.value)}
                className={input}
              />
            </label>
          ))}
        </div>
      </div>

      {problem ? (
        <p role="alert" className="text-sm font-bold text-pink">
          {problem}
        </p>
      ) : (
        <div
          className={`space-y-5 transition-opacity ${report.isPlaceholderData ? "opacity-60" : ""}`}
        >
          {report.data && chart && (
            <section className={`${card} space-y-6`}>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
                {[
                  ["Total sales", naira(sales)],
                  ["Orders", orders.toLocaleString("en-NG")],
                  [
                    "Average order",
                    naira(orders ? Math.round(sales / orders) : 0),
                  ],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-sm text-cocoa/70">{label}</dt>
                    <dd className="text-2xl font-bold">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="space-y-4">
                <h2 className="text-2xl">Sales by {chart.unit}</h2>
                <SalesChart
                  title={`Sales by ${chart.unit}`}
                  points={chart.points}
                />
              </div>
            </section>
          )}
          <DataTable
            key={`${from} ${to}`}
            label="Days with sales"
            rows={[...rows].reverse()}
            columns={columns}
            rowKey={(r) => r.date}
            pending={report.isPending}
            error={report.data ? null : report.error}
            empty="No sales in this period."
            mobile={(r) => (
              <div className="flex justify-between gap-3">
                <span className="text-cocoa/70">
                  {r.orders} {r.orders === 1 ? "order" : "orders"}
                </span>
                <b className="tabular-nums">{naira(r.sales)}</b>
              </div>
            )}
          />
        </div>
      )}
    </>
  );
}
