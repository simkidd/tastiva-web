import type { Metadata } from "next";
import Link from "next/link";
import { field } from "@/components/Field";
import { OrderView } from "@/components/OrderView";
import { card, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Track order" };

export default async function Track({
  searchParams,
}: {
  searchParams: Promise<{ number?: string }>;
}) {
  const number = (await searchParams).number?.trim();

  return (
    <>
      <PageHead title="Where’s my order?" art="pin" />
      <div className="mx-auto grid max-w-[768px] gap-3.5 px-4 pt-8 pb-16 md:px-6">
        <form action="/track" className={card}>
          <label htmlFor="number" className="text-[15px] font-bold">
            Order number
          </label>
          <div className="mt-1.5 flex gap-2.5">
            <input
              id="number"
              name="number"
              required
              defaultValue={number}
              placeholder="TST-…"
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              aria-describedby="number-help"
              className={`${field} mt-0! min-w-0 flex-1`}
            />
            <button className="btn min-h-12 shrink-0 bg-cocoa text-white">
              Track
            </button>
          </div>
          <p id="number-help" className="mt-2 text-[15px]">
            It starts with TST and is shown on the page you saw after ordering.
            Can’t find it?{" "}
            <Link
              href="/contact"
              className="font-bold underline underline-offset-4"
            >
              Message us
            </Link>
            .
          </p>
        </form>
        {number && <OrderView number={number} />}
      </div>
    </>
  );
}
