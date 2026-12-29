"use client";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { lagosDay, salesReport } from "@/lib/admin";
import { toCsv } from "@/lib/csv";
import { naira } from "@/lib/pricing";
import { AdminHead, ListState } from "@/components/admin/AdminHead";
import { card, input } from "@/components/ui";

export function ReportsAdmin() {
  const [from, setFrom] = useState(() => lagosDay(29));
  const [to, setTo] = useState(() => lagosDay(0));
  const report = useQuery({
    queryKey: ["sales", from, to],
    queryFn: () => salesReport(from, to),
    enabled: !!from && !!to,
  });
  const rows = report.data ?? [];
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
        note="Paid or completed orders, not counting cancelled ones."
      />
      <div className="flex flex-wrap items-end gap-3">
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
              onChange={(e) => set(e.target.value)}
              className={input}
            />
          </label>
        ))}
        <button
          type="button"
          disabled={!rows.length}
          onClick={download}
          className="btn btn-lg bg-cocoa text-white hover:bg-cocoa/90"
        >
          Export CSV
        </button>
      </div>
      <ListState
        pending={report.isLoading}
        error={report.error}
        empty={report.data && !rows.length && "No sales in this range."}
      />
      {rows.length > 0 && (
        <section className={`${card} overflow-x-auto`}>
          <p className="text-xs font-bold text-cocoa/65">Total sales</p>
          <p className="mb-4 font-display text-4xl font-bold text-pink">
            {naira(rows.reduce((n, r) => n + r.sales, 0))}
          </p>
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                <th className="pb-2">Date</th>
                <th className="pb-2">Orders</th>
                <th className="pb-2 text-right">Sales</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.date} className="border-t border-cocoa/10">
                  <td className="py-2.5">{r.date}</td>
                  <td>{r.orders}</td>
                  <td className="text-right font-bold">{naira(r.sales)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </>
  );
}
