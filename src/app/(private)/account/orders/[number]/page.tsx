import Link from "next/link";
import { OrderView } from "@/components/OrderView";

export default async function AccountOrderDetailPage({
  params,
}: {
  params: Promise<{ number: string }>;
}) {
  return (
    <div className="space-y-4">
      <Link href="/account/orders" className="inline-block text-sm font-bold text-cocoa/70 underline underline-offset-4 hover:text-cocoa">
        ← Back to orders
      </Link>
      <OrderView number={(await params).number} />
    </div>
  );
}
