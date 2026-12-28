import type { PriceType } from "./pricing";
import { PRICE_TYPES } from "./pricing";
import {
  PRODUCT_BADGES,
  PRODUCT_STATUSES,
  type ProductBadge,
  type ProductInput,
  type ProductStatus,
} from "./validation";

// Types passed from the server page to the product editor in the browser.

/** Everything the editor can pick from: categories, the option library, turnarounds. */
export interface EditorLibrary {
  categories: { id: string; name: string; isActive: boolean }[];
  optionGroups: {
    id: string;
    name: string;
    helpText: string | null;
    values: { id: string; label: string }[];
  }[];
  turnarounds: {
    id: string;
    name: string;
    minDays: number;
    maxDays: number;
    surchargeBp: number;
    isActive: boolean;
  }[];
}

export const EMPTY_PRODUCT: ProductInput = {
  id: null,
  name: "",
  slug: "",
  summary: "",
  description: "",
  status: "DRAFT",
  badge: null,
  imageUrl: null,
  bleedMm: null,
  safeZoneMm: null,
  minDpi: null,
  fileFormats: "",
  artworkNotes: "",
  seoTitle: "",
  seoDescription: "",
  categoryIds: [],
  options: [],
  tiers: [],
  turnarounds: [],
};

// Status, badge and price type are plain text columns; these narrow what
// comes out of the database to the values the app knows about.

export function toProductStatus(value: string): ProductStatus {
  return (PRODUCT_STATUSES as readonly string[]).includes(value)
    ? (value as ProductStatus)
    : "DRAFT";
}

export function toProductBadge(value: string | null): ProductBadge | null {
  return value !== null && (PRODUCT_BADGES as readonly string[]).includes(value)
    ? (value as ProductBadge)
    : null;
}

export function toPriceType(value: string): PriceType {
  return (PRICE_TYPES as readonly string[]).includes(value)
    ? (value as PriceType)
    : "PERCENT";
}

export const STATUS_LABELS: Record<ProductStatus, string> = {
  DRAFT: "Draft",
  PUBLISHED: "Published",
  ARCHIVED: "Archived",
};

export const BADGE_LABELS: Record<ProductBadge, string> = {
  NEW: "New",
  HOT: "Hot",
  POPULAR: "Popular",
};
