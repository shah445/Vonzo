import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { CATALOG_TAG } from "@/lib/config";
import { db } from "@/lib/db";
import { toPriceType, toProductBadge } from "@/lib/product-editor";
import {
  lowestPrice,
  type ShopCategory,
  type ShopProduct,
  type ShopProductCard,
  type ShopTurnaround,
} from "@/lib/shop";
import type { Prisma } from "@/generated/prisma/client";

// Read side of the storefront. Public, so only published products and active
// categories and turnarounds ever leave this file.
//
// Every read is cached and tagged with CATALOG_TAG. Saving anything in the
// admin panel expires that tag, so the shop shows the change on the next
// visit; until then pages are served without touching the database.

const productInclude = {
  categories: {
    select: {
      category: {
        select: { slug: true, name: true, isActive: true, sortOrder: true },
      },
    },
  },
  options: {
    orderBy: { sortOrder: "asc" },
    include: {
      group: { select: { name: true, helpText: true } },
      values: {
        orderBy: { sortOrder: "asc" },
        include: { optionValue: { select: { label: true } } },
      },
    },
  },
  priceTiers: { orderBy: { quantity: "asc" } },
  turnarounds: { include: { turnaround: true } },
} satisfies Prisma.ProductInclude;

type ProductRow = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

function toShopProduct(row: ProductRow): ShopProduct {
  const categories = row.categories
    .map((link) => link.category)
    .filter((category) => category.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))
    .map(({ slug, name }) => ({ slug, name }));

  const options = row.options
    .map((option) => ({
      groupId: option.groupId,
      name: option.group.name,
      helpText: option.group.helpText || null,
      choices: option.values.map((value) => ({
        id: value.optionValueId,
        label: value.optionValue.label,
        isDefault: value.isDefault,
        priceType: toPriceType(value.priceType),
        amount: value.amount,
      })),
    }))
    .filter((option) => option.choices.length > 0);

  const tiers = row.priceTiers.map(({ quantity, price }) => ({
    quantity,
    price,
  }));

  const turnarounds = row.turnarounds
    .filter((link) => link.turnaround.isActive)
    .sort(
      (a, b) =>
        a.turnaround.sortOrder - b.turnaround.sortOrder ||
        a.turnaround.name.localeCompare(b.turnaround.name),
    )
    .map((link) => ({
      id: link.turnaroundId,
      name: link.turnaround.name,
      description: link.turnaround.description || null,
      minDays: link.turnaround.minDays,
      maxDays: link.turnaround.maxDays,
      surchargeBp: link.surchargeBp ?? link.turnaround.surchargeBp,
    }));

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    summary: row.summary || null,
    description: row.description || null,
    badge: toProductBadge(row.badge),
    imageUrl: row.imageUrl,
    categories,
    from: lowestPrice(options, tiers, turnarounds),
    options,
    tiers,
    turnarounds,
    bleedMm: row.bleedMm,
    safeZoneMm: row.safeZoneMm,
    minDpi: row.minDpi,
    fileFormats: row.fileFormats || null,
    artworkNotes: row.artworkNotes || null,
    seoTitle: row.seoTitle || null,
    seoDescription: row.seoDescription || null,
  };
}

function toCard(product: ShopProduct): ShopProductCard {
  const { id, slug, name, summary, badge, imageUrl, categories, from } =
    product;
  return { id, slug, name, summary, badge, imageUrl, categories, from };
}

const BADGE_ORDER = { POPULAR: 0, HOT: 1, NEW: 2 } as const;

/** Every published product, badged ones first, then by name. */
export async function getShopProducts(): Promise<ShopProductCard[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  const rows = await db.product.findMany({
    where: { status: "PUBLISHED" },
    include: productInclude,
    orderBy: { name: "asc" },
  });
  const rank = (card: ShopProductCard) =>
    card.badge ? BADGE_ORDER[card.badge] : 3;
  return rows
    .map(toShopProduct)
    .map(toCard)
    .sort((a, b) => rank(a) - rank(b));
}

/** One published product by its slug, with everything needed to configure it. */
export async function getShopProduct(
  slug: string,
): Promise<ShopProduct | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  const row = await db.product.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: productInclude,
  });
  return row ? toShopProduct(row) : null;
}

/** Active categories that have at least one published product, in menu order. */
export async function getShopCategories(): Promise<ShopCategory[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  const rows = await db.category.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      slug: true,
      name: true,
      description: true,
      imageUrl: true,
      products: {
        where: { product: { status: "PUBLISHED" } },
        orderBy: { product: { name: "asc" } },
        select: { product: { select: { name: true } } },
      },
    },
  });
  return rows
    .filter((row) => row.products.length > 0)
    .map((row) => ({
      slug: row.slug,
      name: row.name,
      description: row.description || null,
      imageUrl: row.imageUrl,
      productCount: row.products.length,
      sampleProducts: row.products.slice(0, 3).map((link) => link.product.name),
    }));
}

/** The production speeds on offer, with their default surcharges. */
export async function getShopTurnarounds(): Promise<ShopTurnaround[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  const rows = await db.turnaround.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description || null,
    minDays: row.minDays,
    maxDays: row.maxDays,
    surchargeBp: row.surchargeBp,
  }));
}

/** Case-insensitive match on name, summary and category names. */
export function searchProducts(
  products: ShopProductCard[],
  query: string,
): ShopProductCard[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return products;
  return products.filter((product) => {
    const haystack = [
      product.name,
      product.summary ?? "",
      ...product.categories.map((category) => category.name),
    ]
      .join(" ")
      .toLowerCase();
    return words.every((word) => haystack.includes(word));
  });
}
