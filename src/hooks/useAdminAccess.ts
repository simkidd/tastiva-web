"use client";
import { useQuery } from "@tanstack/react-query";
import { adminMe, roles } from "@/lib/admin";

/** The signed-in staff member and the admin sections their role may open. The API enforces the same rules. */
export function useAdminAccess() {
  const me = useQuery({
    queryKey: ["admin-me"],
    queryFn: adminMe,
    retry: false,
  });
  const allowed = roles[me.data?.role ?? ""];
  return {
    me,
    allowed,
    can: (section: string) => !!allowed?.includes(section),
  };
}
