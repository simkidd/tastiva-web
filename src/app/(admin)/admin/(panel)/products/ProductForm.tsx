"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import {
  saveOptions,
  saveProduct,
  uploadImage,
  type AdminProduct,
  type OptionRow,
} from "@/lib/admin";
import { categories } from "@/lib/catalog";
import { AdminHead } from "@/components/admin/AdminHead";
import { card, input } from "@/components/ui";
import { ArchiveProduct } from "./ArchiveProduct";
import { OptionFields } from "./OptionFields";
import { PhotoField } from "./PhotoField";

const option = z.object({
  code: z.string(),
  label: z.string().trim().min(1, "Enter a name").max(60, "Use a shorter name"),
  priceDelta: z.number("Enter an amount").int("Use whole naira"),
});
const schema = (isNew: boolean) =>
  z
    .object({
      name: z.string().trim().min(2, "Enter a name").max(120),
      sku: isNew
        ? z
            .string()
            .trim()
            .min(2, "Enter a SKU (your own product code)")
            .max(40)
        : z.string(),
      category: z.enum(["fresh", "meals", "sips", "bakes", "treats"]),
      price: z
        .number("Enter a price")
        .int("Use whole naira")
        .min(1, "Enter a price"),
      salePrice: z
        .number("Enter an amount")
        .int("Use whole naira")
        .min(1, "Enter 1 or more, or leave it empty")
        .optional(),
      badge: z.string().trim().max(20, "Use 20 characters or fewer"),
      description: z.string().trim().min(2, "Describe it").max(2000),
      ingredients: z.string().trim().max(1000, "Use a shorter list"),
      allergens: z.string().trim().max(300, "Use a shorter list"),
      available: z.boolean(),
      sizes: z.array(option),
      addOns: z.array(option),
    })
    // The API applies the same option rules.
    .superRefine((v, ctx) => {
      if (v.salePrice !== undefined && v.salePrice >= v.price)
        ctx.addIssue({
          code: "custom",
          path: ["salePrice"],
          message: "Make it lower than the price",
        });
      if (v.sizes.length && !v.sizes.some((s) => s.priceDelta === 0))
        ctx.addIssue({
          code: "custom",
          path: ["sizes"],
          message: "One size must have an extra charge of 0.",
        });
      for (const list of ["sizes", "addOns"] as const)
        v[list].forEach((o, i) => {
          if ((v.salePrice ?? v.price) + o.priceDelta <= 0)
            ctx.addIssue({
              code: "custom",
              path: [list, i, "priceDelta"],
              message: "This makes the price zero or less",
            });
        });
      if (v.sizes.length + v.addOns.length > 30)
        ctx.addIssue({
          code: "custom",
          path: ["addOns"],
          message: "Use 30 sizes and add-ons or fewer.",
        });
    });
export type ProductValues = z.infer<ReturnType<typeof schema>>;
type TextField = Exclude<
  keyof ProductValues,
  "category" | "available" | "sizes" | "addOns"
>;

const optionsOf = (list: AdminProduct["sizes"]) =>
  list.map((o) => ({ code: o.id, label: o.label, priceDelta: o.priceDelta }));
const valuesOf = (p: AdminProduct): ProductValues => ({
  name: p.name,
  sku: "",
  category: p.category,
  price: p.regularPrice ?? p.price,
  salePrice: p.regularPrice === undefined ? undefined : p.price,
  badge: p.badge ?? "",
  description: p.description,
  ingredients: p.ingredients ?? "",
  allergens: p.allergens ?? "",
  available: p.available,
  sizes: optionsOf(p.sizes),
  addOns: optionsOf(p.addOns),
});

/** The rows the API stores. Existing options keep their code; new ones get one from their name. */
function toRows(v: Pick<ProductValues, "sizes" | "addOns">): OptionRow[] {
  const used = new Set([...v.sizes, ...v.addOns].map((o) => o.code));
  const code = (label: string) => {
    const base =
      label
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .slice(0, 26)
        .replace(/^-|-$/g, "") || "option";
    let next = base;
    for (let n = 2; used.has(next); n++) next = `${base}-${n}`;
    used.add(next);
    return next;
  };
  const rows = (kind: OptionRow["kind"], list: ProductValues["sizes"]) =>
    list.map((o) => ({ ...o, kind, code: o.code || code(o.label) }));
  return [...rows("SIZE", v.sizes), ...rows("ADDON", v.addOns)];
}

export function ProductForm({
  product,
  back,
}: {
  product?: AdminProduct;
  back: string;
}) {
  const isNew = !product;
  const router = useRouter();
  const client = useQueryClient();
  // What the server has. Set after the first save, so a retry never adds a second product.
  const [stored, setStored] = useState(product);
  const [file, setFile] = useState<File | null>(null);
  const form = useForm<ProductValues>({
    resolver: zodResolver(schema(isNew)),
    defaultValues: product
      ? valuesOf(product)
      : {
          name: "",
          sku: "",
          category: "fresh",
          badge: "",
          description: "",
          ingredients: "",
          allergens: "",
          available: true,
          sizes: [],
          addOns: [],
        },
  });
  const {
    register,
    formState: { errors, isSubmitting, isDirty },
  } = form;
  const changed = isDirty || !!file;

  useEffect(() => {
    if (!changed) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed]);

  const submit = async ({
    sizes,
    addOns,
    salePrice,
    ...details
  }: ProductValues) => {
    let p = stored;
    try {
      p = await saveProduct(
        { ...details, promoPrice: salePrice ?? null },
        stored,
      );
      setStored(p);
      const rows = toRows({ sizes, addOns });
      const before = toRows({
        sizes: optionsOf(p.sizes),
        addOns: optionsOf(p.addOns),
      });
      if (JSON.stringify(rows) !== JSON.stringify(before)) {
        p = await saveOptions(p, rows);
        setStored(p);
      }
      if (file) {
        p = { ...p, image: await uploadImage(p, file) };
        setStored(p);
        setFile(null);
      }
      toast.success(isNew ? `${p.name} added` : "Saved");
    } catch (e) {
      const { message } = e as Error;
      toast.error(
        p === stored
          ? message
          : `Only part of this was saved. ${message}. Fix it and save again.`,
      );
      if (p !== stored)
        void client.invalidateQueries({ queryKey: ["admin-products"] });
      return;
    }
    void client.invalidateQueries({ queryKey: ["admin-products"] });
    if (isNew) router.push(back);
    else form.reset(valuesOf(p));
  };

  const field = (
    name: TextField,
    label: string,
    control: React.ReactNode,
    wide = false,
  ) => (
    <div className={`space-y-1 ${wide ? "sm:col-span-2" : ""}`}>
      <label className="block space-y-1 text-sm font-bold">
        <span>{label}</span>
        {control}
      </label>
      {errors[name]?.message && (
        <p
          id={`${name}-error`}
          role="alert"
          className="text-xs font-semibold text-pink"
        >
          {errors[name]?.message}
        </p>
      )}
    </div>
  );
  const invalid = (name: TextField) =>
    errors[name] && {
      "aria-invalid": true,
      "aria-describedby": `${name}-error`,
    };

  return (
    <FormProvider {...form}>
      <AdminHead title={product ? (stored?.name ?? "") : "New product"} />
      <form
        noValidate
        onSubmit={form.handleSubmit(submit, () =>
          toast.error("Check the fields marked in pink"),
        )}
      >
        <div className="grid items-start gap-5 lg:grid-cols-[1fr_19rem]">
          <div className="min-w-0 space-y-5">
            <section className={`${card} grid gap-4 sm:grid-cols-2`}>
              <h2 className="text-2xl sm:col-span-2">Details</h2>
              {field(
                "name",
                "Name",
                <input
                  {...register("name")}
                  {...invalid("name")}
                  className={input}
                />,
                true,
              )}
              {field(
                "price",
                "Price (₦)",
                <input
                  type="number"
                  min={1}
                  {...register("price", { valueAsNumber: true })}
                  {...invalid("price")}
                  className={input}
                />,
              )}
              {field(
                "salePrice",
                "Sale price (₦), optional",
                <input
                  type="number"
                  min={1}
                  placeholder="Empty when not on sale"
                  {...register("salePrice", {
                    setValueAs: (v) =>
                      v === "" || v === undefined ? undefined : Number(v),
                  })}
                  {...invalid("salePrice")}
                  className={input}
                />,
              )}
              <label className="block space-y-1 text-sm font-bold">
                <span>Category</span>
                <select {...register("category")} className={input}>
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              {field(
                "badge",
                "Badge, optional",
                <input
                  placeholder="For example: New"
                  {...register("badge")}
                  {...invalid("badge")}
                  className={input}
                />,
              )}
              {isNew &&
                field(
                  "sku",
                  "SKU (your own product code)",
                  <input
                    {...register("sku")}
                    {...invalid("sku")}
                    className={input}
                  />,
                  true,
                )}
              {field(
                "description",
                "Description",
                <textarea
                  rows={4}
                  {...register("description")}
                  {...invalid("description")}
                  className={input}
                />,
                true,
              )}
            </section>
            <section className={`${card} grid gap-4`}>
              <div className="space-y-1">
                <h2 className="text-2xl">Food details</h2>
                <p className="text-sm text-cocoa/70">
                  Customers see these on the product page. Leave them empty if
                  you are not sure.
                </p>
              </div>
              {field(
                "ingredients",
                "Ingredients",
                <textarea
                  rows={2}
                  placeholder="For example: Yoghurt, oats, honey"
                  {...register("ingredients")}
                  {...invalid("ingredients")}
                  className={input}
                />,
              )}
              {field(
                "allergens",
                "Allergens",
                <input
                  placeholder="For example: Milk, nuts"
                  {...register("allergens")}
                  {...invalid("allergens")}
                  className={input}
                />,
              )}
            </section>
            <section className={`${card} space-y-6`}>
              <OptionFields
                list="sizes"
                title="Sizes"
                note="The customer picks one. Each charge is added to the price, and one size must be 0."
                add="Add size"
              />
              <OptionFields
                list="addOns"
                title="Add-ons"
                note="Optional extras. The customer can pick several."
                add="Add add-on"
              />
            </section>
          </div>
          <div className="space-y-5">
            <PhotoField
              name={stored?.name ?? "New product"}
              image={stored?.image}
              file={file}
              onPick={setFile}
              disabled={isSubmitting}
            />
            <section className={`${card} space-y-2`}>
              <h2 className="text-2xl">Availability</h2>
              <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-bold">
                <input
                  type="checkbox"
                  {...register("available")}
                  className="size-5 accent-pink"
                />
                Available to order
              </label>
              {product?.hidden && (
                <p className="text-sm text-cocoa/70">
                  The shop doesn’t show it now, because its category is hidden.
                  Change that in{" "}
                  <Link
                    href="/admin/categories"
                    className="font-bold underline hover:text-pink"
                  >
                    Categories
                  </Link>
                  .
                </p>
              )}
              {product && (
                <p className="text-sm text-cocoa/70">
                  Change the stock count in{" "}
                  <Link
                    href="/admin/inventory"
                    className="font-bold underline hover:text-pink"
                  >
                    Inventory
                  </Link>
                  .
                </p>
              )}
            </section>
            {product && <ArchiveProduct product={product} back={back} />}
          </div>
        </div>
        <div className="sticky bottom-0 z-10 -mx-4 mt-5 flex items-center justify-end gap-2 border-t border-cocoa/10 bg-white px-4 py-3 sm:-mx-6 sm:px-6 lg:mx-0 lg:mb-4 lg:rounded-2xl lg:border lg:bottom-4">
          <p role="status" className="mr-auto text-sm font-bold text-cocoa/70">
            {changed && !isNew && "Unsaved changes"}
          </p>
          <Link href={back} className="btn hover:bg-stone">
            {changed || isNew ? "Cancel" : "Close"}
          </Link>
          <button
            disabled={isSubmitting || (!isNew && !changed)}
            className="btn bg-pink text-white hover:bg-pink/90"
          >
            {isSubmitting ? "Saving…" : isNew ? "Add product" : "Save changes"}
          </button>
        </div>
      </form>
    </FormProvider>
  );
}
