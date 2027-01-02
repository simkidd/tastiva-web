import { z } from "zod";
export const checkoutSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name"),
  // Spaces and dashes are fine to type. The API wants digits only.
  phone: z.string().transform((v) => v.replace(/[\s()-]/g, "")).pipe(z.string().regex(/^(\+234|0)[789]\d{9}$/, "Enter a Nigerian mobile number, such as 0801 234 5678")),
  email: z.email("Enter a valid email"),
  delivery: z.enum(["standard", "express", "pickup"]),
  address: z.string().trim(), city: z.string().trim(), note: z.string().max(200),
}).superRefine((v, ctx) => {
  if (v.delivery === "pickup") return;
  if (v.address.length < 5) ctx.addIssue({ code: "custom", path: ["address"], message: "Enter your street address" });
  if (v.city.length < 2) ctx.addIssue({ code: "custom", path: ["city"], message: "Enter your area or city" });
});
export type CheckoutForm = z.infer<typeof checkoutSchema>;
