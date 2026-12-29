// Enquiries adapter. Without NEXT_PUBLIC_API_URL messages are kept in this browser only.
import { api, API_URL, ApiError, type Meta } from "./api";

export type EnquiryInput = {
  kind: "CONTACT" | "BESPOKE";
  topic: string;
  name: string;
  email: string;
  message: string;
  phone?: string;
  /** Such as "2027-01-31". */
  eventDate?: string;
  servings?: string;
  budget?: string;
};
export type Enquiry = EnquiryInput & {
  id: string;
  createdAt: string;
  handledAt: string | null;
};
export type EnquiryTab = "new" | "handled" | "all";

const KEY = "tastiva-enquiries";
const SIZE = 20;
const read = (): Enquiry[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Enquiry[];
  } catch {
    return [];
  }
};
const write = (rows: Enquiry[]) =>
  localStorage.setItem(KEY, JSON.stringify(rows));

export async function sendEnquiry(input: EnquiryInput) {
  if (!API_URL) {
    write([
      {
        ...input,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        handledAt: null,
      },
      ...read(),
    ]);
    return;
  }
  try {
    await api("/enquiries", input);
  } catch (e) {
    if (e instanceof ApiError && e.status === 429)
      throw new Error(
        "You’ve sent several messages. Wait a minute, then try again.",
      );
    // The browser's own words for a lost connection mean little to a customer.
    if (!(e instanceof ApiError))
      throw new Error("We couldn’t send that. Check your connection.");
    throw e;
  }
}

export async function listEnquiries(
  tab: EnquiryTab,
  page: number,
): Promise<{ data: Enquiry[]; meta?: Meta }> {
  if (API_URL)
    return api<Enquiry[]>(
      `/enquiries?page=${page}${tab === "all" ? "" : `&status=${tab}`}`,
    );
  const rows = read().filter(
    (e) => tab === "all" || !!e.handledAt === (tab === "handled"),
  );
  return {
    data: rows.slice((page - 1) * SIZE, page * SIZE),
    meta: {
      page,
      limit: SIZE,
      total: rows.length,
      totalPages: Math.max(1, Math.ceil(rows.length / SIZE)),
    },
  };
}

export async function getEnquiry(id: string): Promise<Enquiry> {
  if (API_URL)
    return (await api<Enquiry>(`/enquiries/${encodeURIComponent(id)}`)).data;
  const found = read().find((e) => e.id === id);
  if (!found) throw new Error("Enquiry not found");
  return found;
}

export async function setHandled(id: string, handled: boolean) {
  if (API_URL) {
    await api(`/enquiries/${id}`, { handled }, "PATCH");
    return;
  }
  write(
    read().map((e) =>
      e.id === id
        ? { ...e, handledAt: handled ? new Date().toISOString() : null }
        : e,
    ),
  );
}
