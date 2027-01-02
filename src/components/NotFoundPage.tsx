import Link from "next/link";
import { PageHead } from "./ui";

export function NotFoundPage() {
  return (
    <>
      <PageHead
        title="That page isn’t on the menu"
        sub="It may have moved, or the address has a typo."
        art="plate"
      />
      <div className="mx-auto flex max-w-6xl flex-wrap gap-2.5 px-4 py-8 sm:px-6">
        <Link href="/shop" className="btn btn-lg bg-berry text-white">
          See the menu
        </Link>
        <Link
          href="/track"
          className="btn btn-lg border border-cocoa/15 bg-white hover:bg-stone"
        >
          Track an order
        </Link>
      </div>
    </>
  );
}
