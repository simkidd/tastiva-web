"use client";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { customers } from "@/lib/admin";
import { AdminHead, ListState } from "@/components/admin/AdminHead";
import { card, input } from "@/components/ui";

export function CustomersAdmin() {
  const [q, setQ] = useState("");
  const list = useQuery({
    queryKey: ["customers", q],
    queryFn: () => customers(q.trim()),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <AdminHead
        title="Customers"
        note="Registered accounts, newest first. Guest orders appear under Orders."
      />
      <input
        aria-label="Search customers"
        placeholder="Name or email"
        maxLength={80}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className={`${input} sm:max-w-xs`}
      />
      <ListState
        pending={list.isPending}
        error={list.error}
        empty={list.data?.length === 0 && "No customers found."}
      />
      {list.data?.map((c) => (
        <div
          key={c.id}
          className={`${card} flex flex-wrap justify-between gap-2 text-sm`}
        >
          <p className="min-w-0 break-words">
            <b className="block text-base">{c.name}</b>
            {c.email}
          </p>
          <p className="sm:text-right">
            <b className="block">
              {c.orders} {c.orders === 1 ? "order" : "orders"}
            </b>
            <span className="text-cocoa/65">
              Joined {new Date(c.createdAt).toLocaleDateString("en-NG")}
            </span>
          </p>
        </div>
      ))}
    </>
  );
}
