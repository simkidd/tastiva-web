"use client";
import { toast } from "sonner";
import { useSession } from "@/lib/auth";
import { card, input } from "@/components/ui";

export function AddressesView() {
  const { addresses, setAddresses } = useSession();

  const add = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k)).trim();
    if (!v("label") || !v("street") || !v("city")) return;
    setAddresses([
      ...addresses,
      { id: crypto.randomUUID(), label: v("label"), street: v("street"), city: v("city") },
    ]);
    e.currentTarget.reset();
    toast.success("Address saved");
  };

  return (
    <div className="space-y-5">
      {addresses.length === 0 ? (
        <div className={`${card} text-center`}>
          <p className="text-sm text-cocoa/70">No saved addresses yet. Add one below.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {addresses.map((a) => (
            <div key={a.id} className={`${card} flex items-start justify-between gap-3`}>
              <div className="space-y-1 text-sm">
                <span className="inline-block rounded-full bg-mango/30 px-2.5 py-0.5 text-xs font-bold uppercase">
                  {a.label}
                </span>
                <p className="font-semibold">{a.street}</p>
                <p className="text-cocoa/65">{a.city}</p>
              </div>
              <button
                type="button"
                className="btn btn-sm text-cocoa/60 underline underline-offset-4 hover:text-pink"
                onClick={() => {
                  setAddresses(addresses.filter((x) => x.id !== a.id));
                  toast.success(`${a.label} removed`);
                }}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={add} className={`${card} space-y-4`}>
        <h2 className="text-2xl sm:text-3xl">Add an address</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1 text-sm font-bold sm:col-span-2">
            <span>Label (e.g. Home, Office)</span>
            <input name="label" required placeholder="Home" className={input} />
          </label>
          <label className="block space-y-1 text-sm font-bold">
            <span>Street address</span>
            <input name="street" required placeholder="14 Admiralty Way" className={input} />
          </label>
          <label className="block space-y-1 text-sm font-bold">
            <span>Area or city</span>
            <input name="city" required placeholder="Lekki Phase 1, Lagos" className={input} />
          </label>
        </div>
        <button className="btn bg-pink text-white hover:bg-pink/90">Add address</button>
      </form>
    </div>
  );
}
