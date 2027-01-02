"use client";
import { toast } from "sonner";
import { Field, field } from "@/components/Field";
import { card } from "@/components/ui";
import { useSession, type Address } from "@/lib/auth";

export function AddressesView() {
  const { addresses, setAddresses } = useSession();

  const add = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k)).trim();
    if (!v("label") || !v("street") || !v("city")) return;
    setAddresses([
      ...addresses,
      {
        id: crypto.randomUUID(),
        label: v("label"),
        street: v("street"),
        city: v("city"),
      },
    ]);
    e.currentTarget.reset();
    toast.success("Address saved");
  };
  const remove = (gone: Address) => {
    setAddresses(addresses.filter((a) => a.id !== gone.id));
    toast.success(`${gone.label} removed`, {
      action: {
        label: "Undo",
        onClick: () =>
          setAddresses([...useSession.getState().addresses, gone]),
      },
    });
  };
  const text = (
    name: string,
    label: string,
    placeholder: string,
    maxLength: number,
  ) => (
    <Field label={label}>
      {() => (
        <input
          name={name}
          required
          maxLength={maxLength}
          placeholder={placeholder}
          className={field}
        />
      )}
    </Field>
  );

  return (
    <>
      <section className={card}>
        <h2 className="text-[28px]">Your addresses</h2>
        <p className="mt-2">
          {addresses.length ? "" : "You have no addresses yet. "}
          Checkout fills them in for you. They are kept on this device until you
          sign out.
        </p>
        {addresses.length > 0 && (
          <ul className="mt-3">
            {addresses.map((a) => (
              <li
                key={a.id}
                className="flex items-center justify-between gap-4 border-t border-cocoa/12 py-3"
              >
                <p className="min-w-0 wrap-anywhere">
                  <b className="block">{a.label}</b>
                  {a.street}, {a.city}
                </p>
                <button
                  type="button"
                  aria-label={`Remove ${a.label}`}
                  className="min-h-11 shrink-0 cursor-pointer font-bold underline underline-offset-4"
                  onClick={() => remove(a)}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <form onSubmit={add} className={card}>
        <h2 className="text-[28px]">Add an address</h2>
        <div className="mt-4.5 grid max-w-[520px] gap-4">
          {text("label", "Name, such as Home or Office", "Home", 40)}
          {text("street", "Street address", "14 Admiralty Way", 200)}
          {text("city", "Area", "Lekki Phase 1", 80)}
          <button className="btn min-h-13 justify-self-start bg-berry text-base text-white">
            Save address
          </button>
        </div>
      </form>
    </>
  );
}
