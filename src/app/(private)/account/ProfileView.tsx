"use client";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth";
import { card, input } from "@/components/ui";

export function ProfileView() {
  const { user, addresses, setUser } = useSession();
  const [name, setName] = useState(user?.name ?? "");

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <Link href="/account/addresses" className={`${card} flex items-center justify-between transition-all hover:-translate-y-0.5 hover:shadow-md`}>
          <div>
            <p className="text-xs font-bold tracking-wider text-cocoa/55 uppercase">Saved addresses</p>
            <p className="mt-1 font-display text-3xl text-cocoa">{addresses.length}</p>
          </div>
          <span className="rounded-full bg-mango/30 px-3 py-1 text-xs font-bold text-cocoa">
            Manage →
          </span>
        </Link>

        <Link href="/account/orders" className={`${card} flex items-center justify-between transition-all hover:-translate-y-0.5 hover:shadow-md`}>
          <div>
            <p className="text-xs font-bold tracking-wider text-cocoa/55 uppercase">Order history</p>
            <p className="mt-1 font-display text-2xl text-pink">View orders</p>
          </div>
          <span className="rounded-full bg-blush px-3 py-1 text-xs font-bold text-pink">
            Track →
          </span>
        </Link>
      </div>

      <form
        className={`${card} space-y-4`}
        onSubmit={(e) => {
          e.preventDefault();
          if (user && name.trim().length > 1) {
            setUser({ ...user, name: name.trim() });
            toast.success("Profile updated");
          }
        }}
      >
        <div>
          <h2 className="text-2xl sm:text-3xl">Profile details</h2>
          <p className="mt-1 text-xs text-cocoa/65">Update your display name for faster checkouts.</p>
        </div>

        <label className="block space-y-1 text-sm font-bold">
          <span>Full name</span>
          <input
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={input}
          />
        </label>

        <label className="block space-y-1 text-sm font-bold">
          <span>Email address</span>
          <input value={user?.email ?? ""} disabled className={`${input} bg-stone text-cocoa/60`} />
        </label>

        <button className="btn bg-pink text-white hover:bg-pink/90">Save changes</button>
      </form>
    </div>
  );
}
