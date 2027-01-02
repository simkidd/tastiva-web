"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { SIGN_IN_ENDED } from "@/lib/api";
import { markSignedIn, signOut, useSession } from "@/lib/auth";
import { accountSignInPage } from "@/lib/next-page";
import { card, PageHead } from "@/components/ui";
import { VerifyNotice } from "@/components/VerifyNotice";

const tabs = [
  ["Profile", "/account"],
  ["Saved addresses", "/account/addresses"],
  ["Order history", "/account/orders"],
] as const;

export function AccountShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, setUser } = useSession();
  const [ready, setReady] = useState(false);
  const leaving = useRef(false);

  useEffect(() => {
    void Promise.resolve(useSession.persist.rehydrate()).then(() => setReady(true));
  }, []);

  useEffect(() => {
    const ended = () => setUser(null);
    window.addEventListener(SIGN_IN_ENDED, ended);
    return () => window.removeEventListener(SIGN_IN_ENDED, ended);
  }, [setUser]);

  // proxy.ts turns signed-out visitors away before this page loads. This is for a
  // sign-in that ends while the page is open.
  useEffect(() => {
    if (!ready || leaving.current) return;
    markSignedIn(!!user);
    if (!user) router.replace(accountSignInPage(pathname));
  }, [ready, user, router, pathname]);

  if (!user) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center sm:px-6">
        <p className="text-sm font-bold text-cocoa/60">Loading your account…</p>
      </div>
    );
  }

  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  const leave = async () => {
    try {
      await signOut();
      leaving.current = true;
      setUser(null);
      // A full page load, so none of this customer's details stay in memory.
      window.location.replace("/login");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <>
      <PageHead
        title="My account"
        sub={`Signed in as ${user.email}`}
        art="person"
      />
      <div className="mx-auto grid max-w-5xl items-start gap-6 px-4 py-8 sm:px-6 md:grid-cols-[16rem_1fr]">
        <aside className={`${card} space-y-5`}>
          <div className="flex items-center gap-3 border-b border-cocoa/10 pb-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-pink font-display text-xl font-bold text-white">
              {initials || "T"}
            </span>
            <div className="min-w-0">
              <p className="truncate font-bold text-cocoa">{user.name}</p>
              <p className="truncate text-xs text-cocoa/60">{user.email}</p>
            </div>
          </div>

          <nav aria-label="Account" className="flex flex-wrap gap-1.5 md:flex-col">
            {tabs.map(([label, href]) => {
              const active =
                href === "/account"
                  ? pathname === "/account"
                  : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex min-h-10 items-center rounded-xl px-3.5 text-sm font-bold transition-colors ${
                    active
                      ? "bg-mango text-cocoa"
                      : "text-cocoa/75 hover:bg-stone hover:text-cocoa"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-cocoa/10 pt-4">
            <button
              type="button"
              onClick={leave}
              className="btn btn-sm w-full border border-cocoa/15 bg-white text-cocoa/80 hover:border-pink hover:text-pink"
            >
              Sign out
            </button>
          </div>
        </aside>

        <div className="min-w-0 space-y-5">
          <VerifyNotice />
          {children}
        </div>
      </div>
    </>
  );
}
