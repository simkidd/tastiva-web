"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { errorText, SIGN_IN_ENDED } from "@/lib/api";
import { markSignedIn, signOut, useSession } from "@/lib/auth";
import { accountSignInPage } from "@/lib/next-page";
import { PageHead } from "@/components/ui";
import { VerifyNotice } from "@/components/VerifyNotice";

const tabs = [
  ["Profile", "/account"],
  ["Orders", "/account/orders"],
  ["Addresses", "/account/addresses"],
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

  const leave = async () => {
    try {
      await signOut();
      leaving.current = true;
      setUser(null);
      // A full page load, so none of this customer's details stay in memory.
      window.location.replace("/login");
    } catch (e) {
      toast.error(errorText(e));
    }
  };
  const item =
    "flex min-h-11 shrink-0 cursor-pointer items-center rounded-xl px-3.5 font-bold whitespace-nowrap hover:bg-[#F3EBE8] aria-[current]:bg-cocoa aria-[current]:text-white";

  return (
    <>
      <PageHead
        title="My account"
        sub={user ? `Signed in as ${user.email}` : undefined}
        art="person"
        slim
      />
      {user ? (
        <div className="mx-auto grid max-w-6xl items-start gap-5 px-4 pt-6 pb-16 md:px-6 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-12 lg:pt-9">
          <nav
            aria-label="Account"
            className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:px-0"
          >
            {tabs.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                aria-current={
                  (
                    href === "/account"
                      ? pathname === href
                      : pathname.startsWith(href)
                  )
                    ? "page"
                    : undefined
                }
                className={item}
              >
                {label}
              </Link>
            ))}
            <button type="button" onClick={leave} className={item}>
              Sign out
            </button>
          </nav>
          <div className="grid min-w-0 gap-3.5">
            <VerifyNotice />
            {children}
          </div>
        </div>
      ) : (
        <p className="py-16 text-center font-bold">Loading your account…</p>
      )}
    </>
  );
}
