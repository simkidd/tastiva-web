// Enquiries adapter. Without NEXT_PUBLIC_API_URL messages are kept in this browser only.
import { api, API_URL, ApiError, type Meta } from "./api";
import { pageOf } from "./page-of";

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
  hasPhoto?: boolean;
};
export type EnquiryTab = "new" | "handled" | "all";

const KEY = "tastiva-enquiries";
const read = (): Enquiry[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Enquiry[];
  } catch {
    return [];
  }
};
const write = (rows: Enquiry[]) =>
  localStorage.setItem(KEY, JSON.stringify(rows));

/** A photo only goes with a bespoke request. The preview doesn't keep it. */
export async function sendEnquiry(input: EnquiryInput, photo?: File | null) {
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
    let body: EnquiryInput | FormData = input;
    if (photo) {
      body = new FormData();
      for (const [k, v] of Object.entries(input)) if (v) body.append(k, v);
      body.append("photo", photo);
    }
    await api("/enquiries", body);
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
  limit: number,
): Promise<{ data: Enquiry[]; meta?: Meta }> {
  if (API_URL)
    return api<Enquiry[]>(
      `/enquiries?page=${page}&limit=${limit}${tab === "all" ? "" : `&status=${tab}`}`,
    );
  const rows = read().filter(
    (e) => tab === "all" || !!e.handledAt === (tab === "handled"),
  );
  return pageOf(rows, page, limit);
}

export async function getEnquiry(id: string): Promise<Enquiry> {
  if (API_URL)
    return (await api<Enquiry>(`/enquiries/${encodeURIComponent(id)}`)).data;
  const found = read().find((e) => e.id === id);
  if (!found) throw new Error("Enquiry not found");
  return found;
}

/** A link to the reference photo that works for ten minutes. */
export async function getEnquiryPhoto(id: string): Promise<string> {
  return (
    await api<{ url: string }>(`/enquiries/${encodeURIComponent(id)}/photo`)
  ).data.url;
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
