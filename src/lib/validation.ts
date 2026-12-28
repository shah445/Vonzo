import { z } from "zod";
import { PRICE_TYPES } from "./pricing";

// Shared by the admin forms (types) and the server actions (checks). Every
// action re-validates with these schemas; the browser is never trusted.

export const PRODUCT_STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const PRODUCT_BADGES = ["NEW", "HOT", "POPULAR"] as const;
export type ProductBadge = (typeof PRODUCT_BADGES)[number];

/**
 * Images can only point at files this app stored (see
 * src/server/actions/uploads.ts): the local uploads folder, or the "catalog"
 * folder of a Vercel Blob store.
 */
export const UPLOAD_URL_PATTERN =
  /^(?:\/uploads\/|https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/catalog\/)[a-z0-9-]+\.(png|jpg|webp|avif|gif)$/;

const id = z.string().min(1).max(64);

const name = z
  .string()
  .trim()
  .min(1, "Enter a name")
  .max(80, "Keep the name under 80 characters");

const slug = z
  .string()
  .trim()
  .min(1, "Enter a URL slug")
  .max(80, "Keep the slug under 80 characters")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use lowercase letters, numbers and hyphens only",
  );

/** Optional text: trims, and stores an empty value as null. */
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep this under ${max} characters`)
    .transform((value) => (value.length > 0 ? value : null));

const imageUrl = z
  .string()
  .regex(UPLOAD_URL_PATTERN, "Upload the image again")
  .nullable();

const optionalInt = (min: number, max: number) =>
  z
    .number()
    .int("Enter a whole number")
    .min(min, `Must be ${min} or more`)
    .max(max, `Must be ${max} or less`)
    .nullable();

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1).max(200),
  password: z.string().min(1).max(200),
});

export const categorySchema = z.object({
  id: id.nullable(),
  name,
  slug,
  description: optionalText(2000),
  imageUrl,
  isActive: z.boolean(),
});
export type CategoryInput = z.input<typeof categorySchema>;

export const turnaroundSchema = z
  .object({
    id: id.nullable(),
    name,
    description: optionalText(200),
    minDays: z.number().int("Enter a whole number").min(0).max(90),
    maxDays: z.number().int("Enter a whole number").min(0).max(90),
    surchargeBp: z
      .number()
      .int()
      .min(-9000, "Cannot discount more than 90%")
      .max(100_000, "Must be 1000% or less"),
    isActive: z.boolean(),
  })
  .superRefine((value, ctx) => {
    if (value.maxDays < value.minDays) {
      ctx.addIssue({
        code: "custom",
        path: ["maxDays"],
        message: "Must be the same as or more than the first number",
      });
    }
  });
export type TurnaroundInput = z.input<typeof turnaroundSchema>;

export const optionGroupSchema = z
  .object({
    id: id.nullable(),
    name,
    helpText: optionalText(200),
    values: z
      .array(
        z.object({
          id: id.nullable(),
          label: z
            .string()
            .trim()
            .min(1, "Enter a label")
            .max(80, "Keep the label under 80 characters"),
        }),
      )
      .min(1, "Add at least one choice")
      .max(200),
  })
  .superRefine((value, ctx) => {
    const seen = new Set<string>();
    value.values.forEach((item, index) => {
      const key = item.label.toLowerCase();
      if (seen.has(key)) {
        ctx.addIssue({
          code: "custom",
          path: ["values", index, "label"],
          message: "This choice is listed twice",
        });
      }
      seen.add(key);
    });
  });
export type OptionGroupInput = z.input<typeof optionGroupSchema>;

export const productSchema = z
  .object({
    id: id.nullable(),
    name,
    slug,
    summary: optionalText(200),
    description: optionalText(10_000),
    status: z.enum(PRODUCT_STATUSES),
    badge: z.enum(PRODUCT_BADGES).nullable(),
    imageUrl,
    bleedMm: optionalInt(0, 100),
    safeZoneMm: optionalInt(0, 100),
    minDpi: optionalInt(1, 2400),
    fileFormats: optionalText(120),
    artworkNotes: optionalText(2000),
    seoTitle: optionalText(120),
    seoDescription: optionalText(300),
    categoryIds: z.array(id).max(50),
    options: z
      .array(
        z.object({
          groupId: id,
          values: z
            .array(
              z.object({
                optionValueId: id,
                isDefault: z.boolean(),
                priceType: z.enum(PRICE_TYPES),
                amount: z.number().int().min(-10_000_000).max(10_000_000),
              }),
            )
            .min(1, "Offer at least one choice, or remove this option")
            .max(200),
        }),
      )
      .max(30),
    tiers: z
      .array(
        z.object({
          quantity: z
            .number()
            .int("Enter a whole number")
            .min(1, "Must be 1 or more")
            .max(10_000_000),
          price: z
            .number()
            .int()
            .min(0, "Cannot be negative")
            .max(1_000_000_000),
        }),
      )
      .max(200),
    turnarounds: z
      .array(
        z.object({
          turnaroundId: id,
          surchargeBp: z
            .number()
            .int()
            .min(-9000, "Cannot discount more than 90%")
            .max(100_000, "Must be 1000% or less")
            .nullable(),
        }),
      )
      .max(20),
  })
  .superRefine((value, ctx) => {
    const groups = new Set<string>();
    value.options.forEach((option, index) => {
      if (groups.has(option.groupId)) {
        ctx.addIssue({
          code: "custom",
          path: ["options", index],
          message: "This option is attached twice",
        });
      }
      groups.add(option.groupId);

      const values = new Set<string>();
      for (const item of option.values) {
        if (values.has(item.optionValueId)) {
          ctx.addIssue({
            code: "custom",
            path: ["options", index, "values"],
            message: "A choice is listed twice",
          });
        }
        values.add(item.optionValueId);
      }
    });

    const quantities = new Set<number>();
    value.tiers.forEach((tier, index) => {
      if (quantities.has(tier.quantity)) {
        ctx.addIssue({
          code: "custom",
          path: ["tiers", index, "quantity"],
          message: "This quantity is listed twice",
        });
      }
      quantities.add(tier.quantity);
    });

    const turnarounds = new Set<string>();
    value.turnarounds.forEach((item, index) => {
      if (turnarounds.has(item.turnaroundId)) {
        ctx.addIssue({
          code: "custom",
          path: ["turnarounds", index],
          message: "This turnaround is listed twice",
        });
      }
      turnarounds.add(item.turnaroundId);
    });

    // A published product must be priceable.
    if (value.status === "PUBLISHED") {
      if (value.tiers.length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["tiers"],
          message: "Add at least one quantity and price before publishing",
        });
      }
      if (value.turnarounds.length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["turnarounds"],
          message: "Offer at least one turnaround before publishing",
        });
      }
    }
  });
export type ProductInput = z.input<typeof productSchema>;

/** What every server action returns. */
export type ActionResult<T = undefined> =
  | { ok: true; data: T; message?: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

/** Turns zod issues into { "tiers.2.price": "message" }, first message per field. */
export function toFieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (!(key in errors)) errors[key] = issue.message;
  }
  return errors;
}
