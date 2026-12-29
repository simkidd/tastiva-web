"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { saveProduct, type AdminProduct, type ProductInput } from "@/lib/admin";
import { categories } from "@/lib/catalog";
import { card, input } from "@/components/ui";

export function ProductForm({
  product,
  close,
  saved,
}: {
  product?: AdminProduct;
  close: () => void;
  saved: () => void;
}) {
  const schema = z.object({
    name: z.string().trim().min(2, "Enter a name"),
    sku: product
      ? z.string()
      : z.string().trim().min(2, "Enter a SKU (your own product code)"),
    category: z.enum(["fresh", "meals", "sips", "bakes", "treats"]),
    price: z
      .number("Enter a price")
      .int("Use whole naira")
      .min(1, "Enter a price"),
    description: z.string().trim().min(2, "Describe it"),
    available: z.boolean(),
  });
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProductInput>({
    resolver: zodResolver(schema),
    defaultValues: product
      ? {
          name: product.name,
          sku: "",
          category: product.category,
          price: product.price,
          description: product.description,
          available: product.available,
        }
      : {
          name: "",
          sku: "",
          category: "fresh",
          description: "",
          available: true,
        },
  });
  const submit = async (v: ProductInput) => {
    try {
      await saveProduct(v, product);
      toast.success("Saved");
      saved();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };
  const field = (
    name: "name" | "sku" | "price" | "description",
    label: string,
    control: React.ReactNode,
    wide = false,
  ) => (
    <label
      className={`block space-y-1 text-sm font-bold ${wide ? "md:col-span-2" : ""}`}
    >
      <span>{label}</span>
      {control}
      {errors[name]?.message && (
        <span role="alert" className="block text-xs font-semibold text-pink">
          {errors[name]?.message}
        </span>
      )}
    </label>
  );

  return (
    <form
      noValidate
      onSubmit={handleSubmit(submit)}
      className={`${card} grid gap-4 md:grid-cols-2`}
    >
      <h2 className="text-2xl md:col-span-2">
        {product ? `Edit ${product.name}` : "New product"}
      </h2>
      {field("name", "Name", <input {...register("name")} className={input} />)}
      {!product &&
        field("sku", "SKU", <input {...register("sku")} className={input} />)}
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
        "price",
        "Price (₦)",
        <input
          type="number"
          min={1}
          {...register("price", { valueAsNumber: true })}
          className={input}
        />,
      )}
      {field(
        "description",
        "Description",
        <textarea rows={3} {...register("description")} className={input} />,
        true,
      )}
      <label className="flex min-h-11 items-center gap-2 text-sm font-bold">
        <input
          type="checkbox"
          {...register("available")}
          className="size-5 accent-pink"
        />{" "}
        Available to order
      </label>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={close} className="btn hover:bg-stone">
          Close
        </button>
        <button
          disabled={isSubmitting}
          className="btn bg-pink text-white hover:bg-pink/90"
        >
          Save product
        </button>
      </div>
    </form>
  );
}
