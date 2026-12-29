"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { api, API_URL } from "./api";
export type User = { name: string; email: string };
export type Address = {
  id: string;
  label: string;
  street: string;
  city: string;
};
type Session = {
  user: User | null;
  addresses: Address[];
  setUser: (u: User | null) => void;
  setAddresses: (a: Address[]) => void;
};
export const useSession = create<Session>()(
  persist(
    (set) => ({
      user: null,
      addresses: [],
      setUser: (user) => set(user ? { user } : { user: null, addresses: [] }),
      setAddresses: (addresses) => set({ addresses }),
    }),
    { name: "tastiva-session", skipHydration: true },
  ),
);
// Without an API this is a PREVIEW sign-in: it checks nothing and protects nothing. Passwords are never stored.
export async function signIn(v: {
  email: string;
  password: string;
  name?: string;
}): Promise<User> {
  if (API_URL)
    return (await api<User>(v.name ? "/auth/register" : "/auth/login", v)).data;
  return { name: v.name ?? v.email.split("@")[0], email: v.email };
}
export async function forgotPassword(email: string) {
  if (API_URL) await api("/auth/forgot-password", { email });
}
export async function signOut() {
  if (API_URL) await api("/auth/logout", {});
}
