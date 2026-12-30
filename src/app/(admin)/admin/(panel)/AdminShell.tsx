"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ChevronRight,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";
import { useAdminAccess } from "@/hooks/useAdminAccess";
import { adminLogout, orderCounts } from "@/lib/admin";
import { API_URL } from "@/lib/api";
import { listEnquiries } from "@/lib/enquiries";
import { signInPage } from "@/lib/next-page";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { navGroups } from "@/components/admin/nav";
import { card } from "@/components/ui";

const KEY = "tastiva-admin-sidebar";
const iconButton =
  "grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl text-cocoa/70 transition-colors hover:bg-stone hover:text-cocoa";

function LoadingFrame() {
  return (
    <div
      role="status"
      aria-label="Loading the admin"
      className="min-h-dvh bg-stone lg:pl-60"
    >
      <div className="fixed inset-y-0 left-0 hidden w-60 bg-cocoa lg:block" />
      <div className="h-16 border-b border-cocoa/10 bg-white" />
      <div className="animate-pulse space-y-5 p-4 sm:p-6 lg:p-8">
        <div className="h-10 w-48 rounded-xl bg-cocoa/10" />
        <div className="h-28 rounded-3xl bg-cocoa/10" />
        <div className="h-64 rounded-3xl bg-cocoa/10" />
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [, , section = "", record] = usePathname().split("/");
  const { me, allowed, can } = useAdminAccess();
  const menu = useRef<HTMLDialogElement>(null);
  const [collapsed, setCollapsed] = useState(false);
  const counts = useQuery({
    queryKey: ["admin-orders", "counts", ""],
    queryFn: () => orderCounts(""),
    enabled: can("orders"),
  });
  // Shares its first key with the Enquiries page, so handling one updates the count.
  const enquiries = useQuery({
    queryKey: ["enquiries", "count"],
    queryFn: async () => (await listEnquiries("new", 1, 1)).meta?.total ?? 0,
    enabled: can("enquiries"),
  });

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(KEY) === "collapsed");
    } catch {
      // ignore storage errors
    }
  }, []);

  // A phone menu left open would cover the page once the screen is wide enough for the sidebar.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 64rem)");
    const close = () => wide.matches && menu.current?.close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  const toggle = () => {
    setCollapsed(!collapsed);
    try {
      localStorage.setItem(KEY, collapsed ? "open" : "collapsed");
    } catch {
      // ignore storage errors
    }
  };
  const leave = async () => {
    await adminLogout().catch(() => undefined);
    window.location.assign("/admin/login");
  };
  const signInAgain = async () => {
    const { pathname, search } = window.location;
    await adminLogout().catch(() => undefined);
    window.location.assign(signInPage(pathname + search));
  };

  if (me.isPending) return <LoadingFrame />;

  if (!me.data || !allowed) {
    return (
      <main className="grid min-h-dvh place-items-center p-4">
        <div className={`${card} max-w-sm space-y-4 text-center`}>
          <h1 className="text-3xl">Please sign in again</h1>
          <p className="text-sm text-cocoa/70">
            Your session has ended, or this account has no admin access.
          </p>
          <button
            type="button"
            onClick={signInAgain}
            className="btn w-full bg-pink text-white hover:bg-pink/90"
          >
            Go to staff sign in
          </button>
        </div>
      </main>
    );
  }

  const group = navGroups.find((g) =>
    g.items.some((i) => i.section === section),
  );
  const page = group?.items.find((i) => i.section === section);
  const role = me.data.role.replaceAll("_", " ").toLowerCase();
  const waiting = counts.data?.statuses.PENDING ?? 0;
  const sidebar = {
    section,
    can,
    user: {
      name: me.data.name || me.data.email,
      role: role.charAt(0).toUpperCase() + role.slice(1),
    },
    badges: {
      orders: { count: waiting, note: "waiting to confirm" },
      enquiries: { count: enquiries.data ?? 0, note: "new" },
    },
    onSignOut: leave,
  };

  return (
    <div
      className={`min-h-dvh bg-stone transition-[padding] duration-200 motion-reduce:transition-none ${collapsed ? "lg:pl-[4.5rem]" : "lg:pl-60"}`}
    >
      <a
        href="#admin-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:font-bold"
      >
        Skip to content
      </a>

      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden overflow-hidden transition-[width] duration-200 motion-reduce:transition-none lg:block ${collapsed ? "w-[4.5rem]" : "w-60"}`}
      >
        <AdminSidebar {...sidebar} collapsed={collapsed} />
      </aside>

      <dialog
        ref={menu}
        aria-label="Admin menu"
        onClick={(e) => e.target === menu.current && menu.current.close()}
        className="m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-cocoa p-0 backdrop:bg-cocoa/60 lg:hidden"
      >
        <AdminSidebar {...sidebar} onNavigate={() => menu.current?.close()} />
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => menu.current?.close()}
          className="absolute top-3 right-3 grid size-10 cursor-pointer place-items-center rounded-xl text-white/80 hover:bg-white/10 hover:text-white"
        >
          <X className="size-5" aria-hidden />
        </button>
      </dialog>

      <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-cocoa/10 bg-white px-3 sm:px-5">
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => menu.current?.showModal()}
          className={`${iconButton} lg:hidden`}
        >
          <Menu className="size-5" aria-hidden />
        </button>
        <button
          type="button"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          onClick={toggle}
          className={`${iconButton} max-lg:hidden`}
        >
          {collapsed ? (
            <PanelLeftOpen className="size-5" aria-hidden />
          ) : (
            <PanelLeftClose className="size-5" aria-hidden />
          )}
        </button>
        <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
          <ol className="flex items-center gap-1.5 text-sm">
            {group?.label && (
              <li className="flex items-center gap-1.5 text-cocoa/60 max-sm:hidden">
                {group.label}
                <ChevronRight className="size-4" aria-hidden />
              </li>
            )}
            {record && page && (
              <li className="flex items-center gap-1.5 text-cocoa/60 max-sm:hidden">
                <Link
                  href={`/admin/${page.section}`}
                  className="hover:text-cocoa hover:underline"
                >
                  {page.label}
                </Link>
                <ChevronRight className="size-4" aria-hidden />
              </li>
            )}
            <li aria-current="page" className="truncate font-bold">
              {record
                ? record === "new"
                  ? "New"
                  : "Edit"
                : (page?.label ?? "Admin")}
            </li>
          </ol>
        </nav>
        {!API_URL && (
          <span
            className="shrink-0 rounded-full bg-mango px-3 py-1 text-xs font-bold"
            title="Changes are saved in this browser only. The shop doesn’t see them."
          >
            Sample data
          </span>
        )}
        {waiting > 0 && section !== "orders" && (
          <Link
            href="/admin/orders?tab=new"
            className="btn btn-sm shrink-0 bg-pink text-white hover:bg-pink/90"
          >
            {waiting} to confirm
          </Link>
        )}
      </header>

      <main
        id="admin-main"
        tabIndex={-1}
        className="mx-auto max-w-7xl min-w-0 space-y-5 p-4 outline-none sm:p-6 lg:p-8"
      >
        {!section || can(section) ? (
          children
        ) : (
          <p className={`${card} text-sm font-bold`}>
            Your role doesn’t include this section.
          </p>
        )}
      </main>
    </div>
  );
}
