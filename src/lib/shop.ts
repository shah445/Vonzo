import { siteConfig } from "./config";
import {
  calculatePrice,
  type PriceAdjustment,
  type PriceType,
} from "./pricing";
import { describeDays } from "./utils";
import type { ProductBadge } from "./validation";

// What the storefront knows about the catalog, and how a customer's choices
// become a price. Pure, so the product page (browser) and the basket check
// (server) run the same code.

export interface ShopChoice {
  /** The option library's id for this choice; stable across product edits. */
  id: string;
  label: string;
  isDefault: boolean;
  priceType: PriceType;
  amount: number;
}

export interface ShopOption {
  groupId: string;
  name: string;
  helpText: string | null;
  choices: ShopChoice[];
}

export interface ShopTier {
  quantity: number;
  /** Base price in pence for this quantity, before options and turnaround. */
  price: number;
}

export interface ShopTurnaround {
  id: string;
  name: string;
  description: string | null;
  minDays: number;
  maxDays: number;
  /** Already resolved: the product's override, or the turnaround's default. */
  surchargeBp: number;
}

export interface ShopCategoryRef {
  slug: string;
  name: string;
}

export interface FromPrice {
  price: number;
  quantity: number;
}

/** Enough to draw a product in a grid. */
export interface ShopProductCard {
  id: string;
  slug: string;
  name: string;
  summary: string | null;
  badge: ProductBadge | null;
  imageUrl: string | null;
  categories: ShopCategoryRef[];
  /** Cheapest way to buy it, or null when it cannot be ordered right now. */
  from: FromPrice | null;
}

/** Everything the product page needs. */
export interface ShopProduct extends ShopProductCard {
  description: string | null;
  options: ShopOption[];
  tiers: ShopTier[];
  turnarounds: ShopTurnaround[];
  bleedMm: number | null;
  safeZoneMm: number | null;
  minDpi: number | null;
  fileFormats: string | null;
  artworkNotes: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
}

export interface ShopCategory {
  slug: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  productCount: number;
  /** A few product names, for the category tile. */
  sampleProducts: string[];
}

/** What a customer has picked on a product page. */
export interface Selection {
  /** Option group id -> chosen choice id. */
  options: Record<string, string>;
  quantity: number;
  turnaroundId: string;
}

/** The starting configuration, or null when the product cannot be ordered. */
export function defaultSelection(product: ShopProduct): Selection | null {
  const tier = product.tiers[0];
  const turnaround = product.turnarounds[0];
  if (!tier || !turnaround) return null;

  const options: Record<string, string> = {};
  for (const option of product.options) {
    const choice =
      option.choices.find((item) => item.isDefault) ?? option.choices[0];
    if (!choice) return null;
    options[option.groupId] = choice.id;
  }
  return { options, quantity: tier.quantity, turnaroundId: turnaround.id };
}

/** The chosen choice for every option, or null if any choice is missing. */
export function chosenChoices(
  product: ShopProduct,
  options: Record<string, string>,
): { option: ShopOption; choice: ShopChoice }[] | null {
  const chosen = [];
  for (const option of product.options) {
    const choice = option.choices.find(
      (item) => item.id === options[option.groupId],
    );
    if (!choice) return null;
    chosen.push({ option, choice });
  }
  return chosen;
}

/** Price in pence for a selection, or null when the selection is not valid. */
export function priceSelection(
  product: ShopProduct,
  selection: Selection,
): number | null {
  const tier = product.tiers.find(
    (item) => item.quantity === selection.quantity,
  );
  const turnaround = product.turnarounds.find(
    (item) => item.id === selection.turnaroundId,
  );
  const chosen = chosenChoices(product, selection.options);
  if (!tier || !turnaround || !chosen) return null;

  return calculatePrice(
    tier.price,
    chosen.map(({ choice }) => choice),
    turnaround.surchargeBp,
  );
}

/**
 * The lowest price the product can be bought for: the cheapest choice in
 * every option, on the cheapest turnaround, at whichever quantity costs least.
 */
export function lowestPrice(
  options: readonly ShopOption[],
  tiers: readonly ShopTier[],
  turnarounds: readonly ShopTurnaround[],
): FromPrice | null {
  if (tiers.length === 0 || turnarounds.length === 0) return null;
  const surchargeBp = Math.min(...turnarounds.map((item) => item.surchargeBp));

  let best: FromPrice | null = null;
  for (const tier of tiers) {
    const adjustments: PriceAdjustment[] = [];
    for (const option of options) {
      // Options add up independently, so the cheapest total uses the
      // cheapest choice of each one at this base price.
      let cheapest: ShopChoice | null = null;
      let cheapestCost = Infinity;
      for (const choice of option.choices) {
        const cost =
          choice.priceType === "PERCENT"
            ? (tier.price * choice.amount) / 10_000
            : choice.amount;
        if (cost < cheapestCost) {
          cheapest = choice;
          cheapestCost = cost;
        }
      }
      if (!cheapest) return null;
      adjustments.push(cheapest);
    }
    const price = calculatePrice(tier.price, adjustments, surchargeBp);
    if (!best || price < best.price) {
      best = { price, quantity: tier.quantity };
    }
  }
  return best;
}

// ---- Basket ---------------------------------------------------------------

/** One configured product in the basket, as kept in the browser. */
export interface BasketLine {
  id: string;
  productId: string;
  slug: string;
  selection: Selection;
  /** What was shown when it was added; the server re-checks all of it. */
  snapshot: BasketSnapshot;
}

export interface BasketSnapshot {
  name: string;
  imageUrl: string | null;
  categorySlugs: string[];
  details: { name: string; value: string }[];
  turnaround: string;
  price: number;
}

/** The server's verdict on one basket line. */
export type BasketQuote =
  | {
      id: string;
      available: true;
      snapshot: BasketSnapshot;
      /** Quantities this product can be bought in, for the quantity picker. */
      quantities: number[];
    }
  | { id: string; available: false };

/** Describes a selection for the basket, or null when it is not valid. */
export function snapshotSelection(
  product: ShopProduct,
  selection: Selection,
): BasketSnapshot | null {
  const price = priceSelection(product, selection);
  const chosen = chosenChoices(product, selection.options);
  const turnaround = product.turnarounds.find(
    (item) => item.id === selection.turnaroundId,
  );
  if (price === null || !chosen || !turnaround) return null;

  return {
    name: product.name,
    imageUrl: product.imageUrl,
    categorySlugs: product.categories.map((category) => category.slug),
    details: chosen.map(({ option, choice }) => ({
      name: option.name,
      value: choice.label,
    })),
    turnaround: `${turnaround.name} · ${describeDays(turnaround.minDays, turnaround.maxDays)}`,
    price,
  };
}

export function formatQuantity(quantity: number): string {
  return quantity.toLocaleString(siteConfig.locale);
}
