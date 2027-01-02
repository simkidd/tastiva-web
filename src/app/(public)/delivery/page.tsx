import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { PageHead } from "@/components/ui";
import { API_URL } from "@/lib/api";
import { areas, orderBefore, pickupHours } from "@/lib/delivery-areas";
import { getCheckoutConfig } from "@/lib/orders";
import { naira } from "@/lib/pricing";
import { getStorefront } from "@/lib/storefront";

export const metadata: Metadata = { title: "Delivery" };

const tints = ["#FFE7A3", "#FFD0E0", "#EBD3F5"];

export default async function Page() {
  if (API_URL) await connection();
  const [{ delivery }, { settings }] = await Promise.all([
    getCheckoutConfig(),
    getStorefront(),
  ]);

  return (
    <>
      <PageHead
        title="Order early, get it today"
        sub={`Same-day delivery across ${areas.length} Lagos areas when you order before ${orderBefore}.`}
        art="scooter"
      />
      <div className="mx-auto max-w-6xl px-4 pt-9 pb-16 md:px-6">
        <div className="grid gap-3.5 md:grid-cols-3">
          {delivery.map((d, i) => (
            <section
              key={d.id}
              className="rounded-3xl p-5 md:p-6"
              style={{ background: tints[i % tints.length] }}
            >
              <h2 className="text-[28px]">{d.label}</h2>
              <p className="mt-3.5 text-[34px] leading-tight font-extrabold tabular-nums">
                {d.fee ? naira(d.fee) : "Free"}
              </p>
              <p className="mt-2 wrap-anywhere">
                {d.id === "pickup"
                  ? `${pickupHours}, at ${settings.address}.`
                  : `${d.eta}.`}
                {d.fee > 0 &&
                  d.freeFrom &&
                  ` Free from ${naira(d.freeFrom)}.`}
              </p>
            </section>
          ))}
        </div>

        <section className="pt-10 md:pt-13">
          <h2 className="text-[34px] md:text-[40px]">Where we deliver</h2>
          <p className="mt-2">
            Somewhere else?{" "}
            <Link
              href="/contact"
              className="font-bold underline underline-offset-4"
            >
              Ask us
            </Link>{" "}
            before you order.
          </p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {areas.map((area) => (
              <li
                key={area}
                className="rounded-full border border-cocoa/12 bg-white px-4 py-2.5 text-sm font-bold"
              >
                {area}
              </li>
            ))}
          </ul>
          <Link href="/shop" className="btn mt-9 bg-berry text-white">
            Start an order
          </Link>
        </section>
      </div>
    </>
  );
}
