"use server";

import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/dal";
import { db } from "@/lib/db";
import {
  PRODUCT_STATUSES,
  productSchema,
  type ActionResult,
  type ProductInput,
  type ProductStatus,
} from "@/lib/validation";
import { catalogChanged, failure, invalid } from "./shared";

const STALE_PAGE =
  "Something this product uses was changed or removed elsewhere. Reload the page and try again.";

/**
 * Creates or updates a product together with its categories, options, price
 * tiers and turnarounds. The editor sends the whole product, so the related
 * rows are replaced rather than diffed.
 */
export async function saveProduct(
  input: ProductInput,
): Promise<ActionResult<{ id: string }>> {
  await getCurrentAdmin();

  const parsed = productSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { id, categoryIds, options, tiers, turnarounds, ...fields } =
    parsed.data;

  const slugOwner = await db.product.findUnique({
    where: { slug: fields.slug },
    select: { id: true },
  });
  if (slugOwner && slugOwner.id !== id) {
    return failure("Some fields need attention.", {
      slug: "Another product already uses this slug",
    });
  }

  // Everything referenced must still exist, and each choice must belong to
  // the option it is listed under.
  const uniqueCategoryIds = [...new Set(categoryIds)];
  const [categoryCount, turnaroundCount, optionValues] = await Promise.all([
    db.category.count({ where: { id: { in: uniqueCategoryIds } } }),
    db.turnaround.count({
      where: { id: { in: turnarounds.map((item) => item.turnaroundId) } },
    }),
    db.optionValue.findMany({
      where: {
        id: {
          in: options.flatMap((option) =>
            option.values.map((value) => value.optionValueId),
          ),
        },
      },
      select: { id: true, groupId: true },
    }),
  ]);
  const groupOfValue = new Map(
    optionValues.map((value) => [value.id, value.groupId]),
  );
  const optionsAreValid = options.every((option) =>
    option.values.every(
      (value) => groupOfValue.get(value.optionValueId) === option.groupId,
    ),
  );
  if (
    categoryCount !== uniqueCategoryIds.length ||
    turnaroundCount !== turnarounds.length ||
    !optionsAreValid
  ) {
    return failure(STALE_PAGE);
  }

  const relations = {
    categories: {
      create: uniqueCategoryIds.map((categoryId) => ({ categoryId })),
    },
    options: {
      create: options.map((option, optionIndex) => {
        // Exactly one default per option: the first one flagged, else the first.
        const flagged = option.values.findIndex((value) => value.isDefault);
        const defaultIndex = flagged === -1 ? 0 : flagged;
        return {
          groupId: option.groupId,
          sortOrder: optionIndex,
          values: {
            create: option.values.map((value, valueIndex) => ({
              optionValueId: value.optionValueId,
              isDefault: valueIndex === defaultIndex,
              priceType: value.priceType,
              amount: value.amount,
              sortOrder: valueIndex,
            })),
          },
        };
      }),
    },
    priceTiers: {
      create: [...tiers]
        .sort((a, b) => a.quantity - b.quantity)
        .map((tier) => ({ quantity: tier.quantity, price: tier.price })),
    },
    turnarounds: {
      create: turnarounds.map((item) => ({
        turnaroundId: item.turnaroundId,
        surchargeBp: item.surchargeBp,
      })),
    },
  };

  let savedId: string;
  if (id) {
    const existing = await db.product.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) return failure("This product no longer exists.");

    await db.$transaction(async (tx) => {
      await tx.productCategory.deleteMany({ where: { productId: id } });
      await tx.productOption.deleteMany({ where: { productId: id } });
      await tx.priceTier.deleteMany({ where: { productId: id } });
      await tx.productTurnaround.deleteMany({ where: { productId: id } });
      await tx.product.update({
        where: { id },
        data: { ...fields, ...relations },
      });
    });
    savedId = id;
  } else {
    const created = await db.product.create({
      data: { ...fields, ...relations },
      select: { id: true },
    });
    savedId = created.id;
  }

  catalogChanged();
  return { ok: true, data: { id: savedId } };
}

/**
 * Deletes a product. Pass `thenOpenList` when deleting from the product's own
 * page, which no longer exists afterwards.
 */
export async function deleteProduct(
  id: string,
  thenOpenList?: boolean,
): Promise<ActionResult<null>> {
  await getCurrentAdmin();
  if (typeof id !== "string") return failure("Invalid request.");

  await db.product.deleteMany({ where: { id } });

  catalogChanged();
  if (thenOpenList === true) redirect("/admin/products");
  return { ok: true, data: null };
}

/** Publish, unpublish or archive from the product list. */
export async function setProductStatus(
  id: string,
  status: ProductStatus,
): Promise<ActionResult<null>> {
  await getCurrentAdmin();
  if (typeof id !== "string" || !PRODUCT_STATUSES.includes(status)) {
    return failure("Invalid request.");
  }

  const product = await db.product.findUnique({
    where: { id },
    select: { _count: { select: { priceTiers: true, turnarounds: true } } },
  });
  if (!product) return failure("This product no longer exists.");
  if (
    status === "PUBLISHED" &&
    (product._count.priceTiers === 0 || product._count.turnarounds === 0)
  ) {
    return failure(
      "Add at least one quantity price and one turnaround before publishing.",
    );
  }

  await db.product.update({ where: { id }, data: { status } });

  catalogChanged();
  return { ok: true, data: null };
}

/** Copies a product, with all its options and prices, as a new draft. */
export async function duplicateProduct(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  await getCurrentAdmin();
  if (typeof id !== "string") return failure("Invalid request.");

  const source = await db.product.findUnique({
    where: { id },
    // Leave out what the copy must not inherit.
    omit: { id: true, createdAt: true, updatedAt: true },
    include: {
      categories: true,
      options: { include: { values: true } },
      priceTiers: true,
      turnarounds: true,
    },
  });
  if (!source) return failure("This product no longer exists.");

  const { categories, options, priceTiers, turnarounds, ...fields } = source;

  const baseSlug = `${source.slug}-copy`.slice(0, 76);
  let slug = baseSlug;
  for (let attempt = 2; ; attempt += 1) {
    const taken = await db.product.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (!taken) break;
    slug = `${baseSlug}-${attempt}`;
  }

  const copy = await db.product.create({
    data: {
      ...fields,
      name: `${source.name} (copy)`.slice(0, 80),
      slug,
      status: "DRAFT",
      categories: {
        create: categories.map((link) => ({ categoryId: link.categoryId })),
      },
      options: {
        create: options.map((option) => ({
          groupId: option.groupId,
          sortOrder: option.sortOrder,
          values: {
            create: option.values.map((value) => ({
              optionValueId: value.optionValueId,
              isDefault: value.isDefault,
              priceType: value.priceType,
              amount: value.amount,
              sortOrder: value.sortOrder,
            })),
          },
        })),
      },
      priceTiers: {
        create: priceTiers.map((tier) => ({
          quantity: tier.quantity,
          price: tier.price,
        })),
      },
      turnarounds: {
        create: turnarounds.map((item) => ({
          turnaroundId: item.turnaroundId,
          surchargeBp: item.surchargeBp,
        })),
      },
    },
    select: { id: true },
  });

  catalogChanged();
  return { ok: true, data: { id: copy.id } };
}
