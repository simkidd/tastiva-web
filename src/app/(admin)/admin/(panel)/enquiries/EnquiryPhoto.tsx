"use client";
import { useQuery } from "@tanstack/react-query";
import { getEnquiryPhoto } from "@/lib/enquiries";

/** The customer's reference photo. Its link lasts ten minutes, so an open panel fetches a new one. */
export function EnquiryPhoto({ id }: { id: string }) {
  const q = useQuery({
    queryKey: ["enquiry-photo", id],
    queryFn: () => getEnquiryPhoto(id),
    staleTime: 8 * 60_000,
    refetchInterval: 8 * 60_000,
    gcTime: 0,
  });

  return (
    <section className="space-y-2.5">
      <h3 className="font-sans text-sm font-bold tracking-normal normal-case">
        Reference photo
      </h3>
      {q.data ? (
        <a
          href={q.data}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-fit font-bold underline underline-offset-4 hover:text-pink"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={q.data}
            alt="Reference photo from the customer"
            referrerPolicy="no-referrer"
            className="mb-2 max-h-72 max-w-full rounded-2xl bg-stone object-contain"
          />
          Open full size
        </a>
      ) : q.isError ? (
        <p role="alert" className="font-bold text-pink">
          The photo didn’t load.{" "}
          <button
            type="button"
            onClick={() => q.refetch()}
            className="cursor-pointer underline underline-offset-4"
          >
            Try again
          </button>
        </p>
      ) : (
        <p role="status" className="text-cocoa/70">
          Loading the photo…
        </p>
      )}
    </section>
  );
}
