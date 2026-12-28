import "server-only";
import { verifySession } from "@/lib/dal";
import { db } from "@/lib/db";
import {
  toPriceType,
  toProductBadge,
  toProductStatus,
  type EditorLibrary,
} from "@/lib/product-editor";
import type { ProductInput, ProductStatus } from "@/lib/validation";
import type { Prisma } from "@/generated/prisma/client";

// Read side of the admin panel. Every function checks the session before it
// touches the database.

const byOrderThenName = [
  { sortOrder: "asc" as const },
  { name: "asc" as const },
];

export async function getDashboard() {
  await verifySession();
  const [
    productCount,
    publishedCount,
    categoryCount,
    optionGroupCount,
    turnaroundCount,
    recentProducts,
  ] = await Promise.all([
    db.product.count(),
    db.product.count({ where: { status: "PUBLISHED" } }),
    db.category.count(),
    db.optionGroup.count(),
    db.turnaround.count(),
    db.product.findMany({
      orderBy: { updatedAt: "desc" },
      take: 5,
      select: {
        id: true,
        name: true,
        status: true,
        imageUrl: true,
        updatedAt: true,
      },
    }),
  ]);
  return {
    productCount,
    publishedCount,
    categoryCount,
    optionGroupCount,
    turnaroundCount,
    recentProducts,
  };
}

export async function listCategories() {
  await verifySession();
  return db.category.findMany({
    orderBy: byOrderThenName,
    include: { _count: { select: { products: true } } },
  });
}

export async function getCategory(id: string) {
  await verifySession();
  return db.category.findUnique({ where: { id } });
}

export async function listTurnarounds() {
  await verifySession();
  return db.turnaround.findMany({
    orderBy: byOrderThenName,
    include: { _count: { select: { products: true } } },
  });
}

export async function getTurnaround(id: string) {
  await verifySession();
  return db.turnaround.findUnique({ where: { id } });
}

export async function listOptionGroups() {
  await verifySession();
  return db.optionGroup.findMany({
    orderBy: byOrderThenName,
    include: {
      values: { orderBy: { sortOrder: "asc" } },
      _count: { select: { products: true } },
    },
  });
}

export async function getOptionGroup(id: string) {
  await verifySession();
  return db.optionGroup.findUnique({
    where: { id },
    include: {
      values: { orderBy: { sortOrder: "asc" } },
      _count: { select: { products: true } },
    },
  });
}

export const PRODUCTS_PER_PAGE = 25;

export interface ProductFilters {
  search?: string;
  status?: ProductStatus;
  categoryId?: string;
  page: number;
}

export async function listProducts(filters: ProductFilters) {
  await verifySession();

  const where: Prisma.ProductWhereInput = {};
  if (filters.search) where.name = { contains: filters.search };
  if (filters.status) where.status = filters.status;
  if (filters.categoryId) {
    where.categories = { some: { categoryId: filters.categoryId } };
  }

  const [total, products] = await Promise.all([
    db.product.count({ where }),
    db.product.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: (filters.page - 1) * PRODUCTS_PER_PAGE,
      take: PRODUCTS_PER_PAGE,
      select: {
        id: true,
        name: true,
        slug: true,
        status: true,
        badge: true,
        imageUrl: true,
        updatedAt: true,
        categories: {
          select: { category: { select: { id: true, name: true } } },
        },
        // Lowest base price, shown as "from £x".
        priceTiers: {
          orderBy: { price: "asc" },
          take: 1,
          select: { price: true },
        },
        _count: { select: { options: true, priceTiers: true } },
      },
    }),
  ]);

  return {
    total,
    pageCount: Math.max(1, Math.ceil(total / PRODUCTS_PER_PAGE)),
    products,
  };
}

/** The category list for the filter on the products page. */
export async function listCategoryNames() {
  await verifySession();
  return db.category.findMany({
    orderBy: byOrderThenName,
    select: { id: true, name: true },
  });
}

export async function getEditorLibrary(): Promise<EditorLibrary> {
  await verifySession();
  const [categories, optionGroups, turnarounds] = await Promise.all([
    db.category.findMany({
      orderBy: byOrderThenName,
      select: { id: true, name: true, isActive: true },
    }),
    db.optionGroup.findMany({
      orderBy: byOrderThenName,
      select: {
        id: true,
        name: true,
        helpText: true,
        values: {
          orderBy: { sortOrder: "asc" },
          select: { id: true, label: true },
        },
      },
    }),
    db.turnaround.findMany({
      orderBy: byOrderThenName,
      select: {
        id: true,
        name: true,
        minDays: true,
        maxDays: true,
        surchargeBp: true,
        isActive: true,
      },
    }),
  ]);
  return { categories, optionGroups, turnarounds };
}

/** A product in the shape the editor works with, or null when it does not exist. */
export async function getProductForEditor(
  id: string,
): Promise<ProductInput | null> {
  await verifySession();
  const product = await db.product.findUnique({
    where: { id },
    include: {
      categories: { select: { categoryId: true } },
      options: {
        orderBy: { sortOrder: "asc" },
        include: { values: { orderBy: { sortOrder: "asc" } } },
      },
      priceTiers: { orderBy: { quantity: "asc" } },
      turnarounds: true,
    },
  });
  if (!product) return null;

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    summary: product.summary ?? "",
    description: product.description ?? "",
    status: toProductStatus(product.status),
    badge: toProductBadge(product.badge),
    imageUrl: product.imageUrl,
    bleedMm: product.bleedMm,
    safeZoneMm: product.safeZoneMm,
    minDpi: product.minDpi,
    fileFormats: product.fileFormats ?? "",
    artworkNotes: product.artworkNotes ?? "",
    seoTitle: product.seoTitle ?? "",
    seoDescription: product.seoDescription ?? "",
    categoryIds: product.categories.map((link) => link.categoryId),
    options: product.options.map((option) => ({
      groupId: option.groupId,
      values: option.values.map((value) => ({
        optionValueId: value.optionValueId,
        isDefault: value.isDefault,
        priceType: toPriceType(value.priceType),
        amount: value.amount,
      })),
    })),
    tiers: product.priceTiers.map((tier) => ({
      quantity: tier.quantity,
      price: tier.price,
    })),
    turnarounds: product.turnarounds.map((item) => ({
      turnaroundId: item.turnaroundId,
      surchargeBp: item.surchargeBp,
    })),
  };
}
