"use client";
import Image from "next/image";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { navGroups, sectionHref } from "./nav";

type Props = {
  section: string;
  can: (section: string) => boolean;
  user: { name: string; role: string };
  /** Counts beside a link, by section. `note` finishes the count for screen readers. */
  badges: Record<string, { count: number; note: string }>;
  /** Icons only, on wide screens. */
  collapsed?: boolean;
  onNavigate?: () => void;
  onSignOut: () => void;
};

const row =
  "flex min-h-10 items-center gap-3 lg:min-h-8.5 rounded-xl px-3 text-sm font-bold transition-colors";

/** Sidebar contents, shared by the fixed desktop sidebar and the slide-in phone menu. */
export function AdminSidebar({
  section,
  can,
  user,
  badges,
  collapsed = false,
  onNavigate,
  onSignOut,
}: Props) {
  const text = collapsed ? "sr-only" : "truncate";
  const groups = navGroups
    .map((g) => ({
      ...g,
      items: g.items.filter((i) => !i.section || can(i.section)),
    }))
    .filter((g) => g.items.length);

  return (
    <div className="flex h-full flex-col bg-cocoa text-white">
      <div
        className={`flex h-16 shrink-0 items-center border-b border-white/10 ${collapsed ? "justify-center" : "px-5"}`}
      >
        <Link href="/admin" onClick={onNavigate}>
          {collapsed ? (
            <Image
              src="/icon.svg"
              alt="Tastiva admin"
              width={36}
              height={36}
              className="size-9"
            />
          ) : (
            <Image
              src="/logo-light.svg"
              alt="Tastiva admin"
              width={1000}
              height={508}
              priority
              className="h-auto w-24"
            />
          )}
        </Link>
      </div>

      <nav
        aria-label="Admin"
        className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain px-3 py-3 [scrollbar-color:rgb(255_255_255/0.3)_transparent] [scrollbar-width:thin]"
      >
        {groups.map((g, i) => (
          <div
            key={g.label ?? "main"}
            className={
              collapsed && i > 0 ? "border-t border-white/10 pt-2" : ""
            }
          >
            {g.label && (
              <p
                className={
                  collapsed
                    ? "sr-only"
                    : "mb-0.5 px-3 text-xs font-bold text-white/55"
                }
              >
                {g.label}
              </p>
            )}
            <ul className="space-y-0.5">
              {g.items.map((item) => {
                const active = section === item.section;
                const badge = badges[item.section];
                return (
                  <li key={item.section}>
                    <Link
                      href={sectionHref(item.section)}
                      onClick={onNavigate}
                      title={collapsed ? item.label : undefined}
                      aria-current={active ? "page" : undefined}
                      className={`relative ${row} ${collapsed ? "justify-center" : ""} ${active ? "bg-mango text-cocoa" : "text-white/80 hover:bg-white/10 hover:text-white"}`}
                    >
                      <item.icon
                        className="size-[1.125rem] shrink-0"
                        aria-hidden
                      />
                      <span className={text}>{item.label}</span>
                      {badge?.count > 0 && (
                        <span
                          className={
                            collapsed
                              ? "absolute top-1.5 right-2 size-2.5 rounded-full bg-pink ring-2 ring-cocoa"
                              : `ml-auto grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-xs ${active ? "bg-cocoa text-white" : "bg-pink text-white"}`
                          }
                        >
                          <span className={collapsed ? "sr-only" : ""}>
                            {badge.count}
                          </span>
                          <span className="sr-only"> {badge.note}</span>
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 space-y-1 border-t border-white/10 p-3">
        <Link
          href="/"
          target="_blank"
          title={collapsed ? "View shop" : undefined}
          className={`${row} ${collapsed ? "justify-center" : ""} text-white/80 hover:bg-white/10 hover:text-white`}
        >
          <ExternalLink className="size-[1.125rem] shrink-0" aria-hidden />
          <span className={text}>View shop</span>
        </Link>
        <div
          className={`flex items-center gap-3 ${collapsed ? "flex-col" : "px-1 pt-2"}`}
        >
          <span
            aria-hidden
            title={collapsed ? user.name : undefined}
            className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/15 text-sm font-bold uppercase"
          >
            {user.name.charAt(0)}
          </span>
          <div className={collapsed ? "sr-only" : "min-w-0 flex-1"}>
            <p className="truncate text-sm font-bold">{user.name}</p>
            <p className="truncate text-xs text-white/65">{user.role}</p>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            aria-label="Sign out"
            title="Sign out"
            className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <LogOut className="size-[1.125rem]" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
