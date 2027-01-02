"use client";
import { useMutation } from "@tanstack/react-query";
import { Mail, Phone } from "lucide-react";
import { setHandled, type Enquiry } from "@/lib/enquiries";
import { SidePanel } from "@/components/admin/SidePanel";
import { EnquiryPhoto } from "./EnquiryPhoto";

const icon = "mt-0.5 size-4 shrink-0 text-cocoa/60";

export function EnquiryStatus({ enquiry }: { enquiry: Enquiry }) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap ${enquiry.handledAt ? "bg-[#DDF0C8]" : "bg-[#FFE7A3]"}`}
    >
      {enquiry.handledAt ? "Handled" : "New"}
    </span>
  );
}

const day = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString("en-NG", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export function EnquiryPanel({
  enquiry: e,
  onChanged,
  onClose,
}: {
  enquiry: Enquiry;
  /** Resolves once the fresh enquiry is loaded. */
  onChanged: () => Promise<void>;
  onClose: () => void;
}) {
  const mark = useMutation({
    mutationFn: () => setHandled(e.id, !e.handledAt),
    onSettled: onChanged,
  });
  const facts = [
    ["Target date", e.eventDate && day(e.eventDate)],
    ["Guests or boxes", e.servings],
    ["Budget", e.budget],
  ].filter((f): f is [string, string] => !!f[1]);

  return (
    <SidePanel
      title={e.topic}
      note={`Sent ${new Date(e.createdAt).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })}`}
      onClose={onClose}
      footer={
        <>
          {mark.isError && (
            <p role="alert" className="mb-3 text-sm font-bold text-pink">
              {mark.error.message}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <a
              href={`mailto:${e.email}?subject=${encodeURIComponent(`Tastiva: ${e.topic}`)}`}
              className="btn flex-1 border border-cocoa/15 whitespace-nowrap hover:bg-stone"
            >
              Reply by email
            </a>
            <button
              type="button"
              disabled={mark.isPending}
              onClick={() => mark.mutate()}
              className="btn flex-1 bg-cocoa whitespace-nowrap text-white hover:bg-cocoa/90"
            >
              {e.handledAt ? "Mark as new" : "Mark as handled"}
            </button>
          </div>
        </>
      }
    >
      <div className="space-y-6 text-sm">
        <div role="status">
          <EnquiryStatus enquiry={e} />
        </div>
        <section className="space-y-2.5">
          <h3 className="font-sans text-sm font-bold tracking-normal break-words normal-case">
            {e.name}
          </h3>
          <a
            href={`mailto:${e.email}`}
            className="flex w-fit gap-2.5 break-all hover:text-pink"
          >
            <Mail className={icon} aria-hidden />
            {e.email}
          </a>
          {e.phone && (
            <a
              href={`tel:${e.phone.replace(/[^+\d]/g, "")}`}
              className="flex w-fit gap-2.5 hover:text-pink"
            >
              <Phone className={icon} aria-hidden />
              {e.phone}
            </a>
          )}
        </section>
        {facts.length > 0 && (
          <dl className="divide-y divide-cocoa/10 border-y border-cocoa/10">
            {facts.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 py-3">
                <dt className="text-cocoa/70">{label}</dt>
                <dd className="text-right font-bold break-words">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        <p className="leading-relaxed break-words whitespace-pre-wrap">
          {e.message}
        </p>
        {e.hasPhoto && <EnquiryPhoto id={e.id} />}
      </div>
    </SidePanel>
  );
}
