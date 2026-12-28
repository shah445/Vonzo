import {
  moneyToInput,
  parseMoney,
  parsePercent,
  percentToInput,
} from "@/lib/money";
import type { PriceAdjustment, PriceType } from "@/lib/pricing";
import type { EditorLibrary } from "@/lib/product-editor";
import type {
  ProductBadge,
  ProductInput,
  ProductStatus,
} from "@/lib/validation";

// The product editor's working copy. It mirrors ProductInput, except that
// anything typed as a number is kept as text until the product is saved, and
// options and turnarounds are keyed by id so they stay in step with the
// library when it changes.

export interface ChoiceState {
  offered: boolean;
  isDefault: boolean;
  priceType: PriceType;
  /** Typed text: a percentage or a money amount. Blank means no change. */
  amount: string;
}

export interface OptionState {
  groupId: string;
  /** Keyed by option value id. A missing entry means "not offered". */
  choices: Record<string, ChoiceState>;
}

export interface TierState {
  /** Stable key for React; not saved. */
  key: string;
  quantity: string;
  price: string;
}

export interface TurnaroundState {
  offered: boolean;
  /** Typed percentage. Blank means "use the turnaround's default". */
  surcharge: string;
}

export interface EditorState {
  name: string;
  slug: string;
  /** False while a new product's slug still follows its name. */
  slugEdited: boolean;
  summary: string;
  description: string;
  status: ProductStatus;
  badge: ProductBadge | null;
  imageUrl: string | null;
  bleedMm: string;
  safeZoneMm: string;
  minDpi: string;
  fileFormats: string;
  artworkNotes: string;
  seoTitle: string;
  seoDescription: string;
  categoryIds: string[];
  options: OptionState[];
  tiers: TierState[];
  /** Keyed by turnaround id. */
  turnarounds: Record<string, TurnaroundState>;
}

export type Update = (
  change: Partial<EditorState> | ((current: EditorState) => EditorState),
) => void;

export interface TabProps {
  state: EditorState;
  update: Update;
  errors: Record<string, string>;
  library: EditorLibrary;
}

// Keys only need to be unique within the page, so a counter is enough.
let tierCount = 0;
export function newTier(quantity = "", price = ""): TierState {
  return { key: `tier-${(tierCount += 1)}`, quantity, price };
}

function amountToText(priceType: PriceType, amount: number): string {
  if (amount === 0) return "";
  return priceType === "PERCENT"
    ? percentToInput(amount)
    : moneyToInput(amount);
}

export function toState(product: ProductInput): EditorState {
  return {
    name: product.name,
    slug: product.slug,
    slugEdited: product.id !== null,
    summary: product.summary,
    description: product.description,
    status: product.status,
    badge: product.badge,
    imageUrl: product.imageUrl,
    bleedMm: product.bleedMm?.toString() ?? "",
    safeZoneMm: product.safeZoneMm?.toString() ?? "",
    minDpi: product.minDpi?.toString() ?? "",
    fileFormats: product.fileFormats,
    artworkNotes: product.artworkNotes,
    seoTitle: product.seoTitle,
    seoDescription: product.seoDescription,
    categoryIds: product.categoryIds,
    options: product.options.map((option) => ({
      groupId: option.groupId,
      choices: Object.fromEntries(
        option.values.map((value) => [
          value.optionValueId,
          {
            offered: true,
            isDefault: value.isDefault,
            priceType: value.priceType,
            amount: amountToText(value.priceType, value.amount),
          },
        ]),
      ),
    })),
    tiers: product.tiers.map((tier) =>
      newTier(String(tier.quantity), moneyToInput(tier.price)),
    ),
    turnarounds: Object.fromEntries(
      product.turnarounds.map((item) => [
        item.turnaroundId,
        {
          offered: true,
          surcharge:
            item.surchargeBp === null ? "" : percentToInput(item.surchargeBp),
        },
      ]),
    ),
  };
}

// --- Reading typed values -------------------------------------------------

/** A choice's price change in pence or basis points. Null when it is not a number. */
export function parseChoiceAmount(choice: ChoiceState): number | null {
  const text = choice.amount.trim();
  if (text === "") return 0;
  return choice.priceType === "PERCENT" ? parsePercent(text) : parseMoney(text);
}

export function parseQuantity(text: string): number | null {
  const cleaned = text.trim().replace(/,/g, "");
  if (!/^\d+$/.test(cleaned)) return null;
  const quantity = Number(cleaned);
  return quantity >= 1 ? quantity : null;
}

export function parsePrice(text: string): number | null {
  const price = parseMoney(text);
  return price !== null && price >= 0 ? price : null;
}

// --- Price preview ---------------------------------------------------------

export interface PreviewOption {
  groupId: string;
  name: string;
  choices: (PriceAdjustment & {
    id: string;
    label: string;
    isDefault: boolean;
  })[];
}

export interface PricingSnapshot {
  tiers: { quantity: number; price: number }[];
  turnarounds: { id: string; name: string; surchargeBp: number }[];
  options: PreviewOption[];
}

/**
 * Everything on the page that can currently be priced. Entries that are
 * blank or not yet valid numbers are left out rather than reported.
 */
export function readPricing(
  state: EditorState,
  library: EditorLibrary,
): PricingSnapshot {
  const tiers: PricingSnapshot["tiers"] = [];
  const seen = new Set<number>();
  for (const row of state.tiers) {
    const quantity = parseQuantity(row.quantity);
    const price = parsePrice(row.price);
    if (quantity === null || price === null || seen.has(quantity)) continue;
    seen.add(quantity);
    tiers.push({ quantity, price });
  }
  tiers.sort((a, b) => a.quantity - b.quantity);

  const turnarounds: PricingSnapshot["turnarounds"] = [];
  for (const item of library.turnarounds) {
    const entry = state.turnarounds[item.id];
    if (!entry?.offered) continue;
    const text = entry.surcharge.trim();
    const surchargeBp = text === "" ? item.surchargeBp : parsePercent(text);
    if (surchargeBp === null) continue;
    turnarounds.push({ id: item.id, name: item.name, surchargeBp });
  }

  const options: PreviewOption[] = [];
  for (const option of state.options) {
    const group = library.optionGroups.find(
      (candidate) => candidate.id === option.groupId,
    );
    if (!group) continue;
    const choices: PreviewOption["choices"] = [];
    for (const value of group.values) {
      const choice = option.choices[value.id];
      if (!choice?.offered) continue;
      choices.push({
        id: value.id,
        label: value.label,
        isDefault: choice.isDefault,
        priceType: choice.priceType,
        amount: parseChoiceAmount(choice) ?? 0,
      });
    }
    if (choices.length > 0) {
      options.push({ groupId: group.id, name: group.name, choices });
    }
  }

  return { tiers, turnarounds, options };
}

// --- Saving ----------------------------------------------------------------

export type BuildResult =
  | { ok: true; input: ProductInput }
  | { ok: false; errors: Record<string, string> };

/**
 * Converts the working copy into what the server expects, or lists what has
 * to be fixed first. Error keys:
 *   name, slug, bleedMm, safeZoneMm, minDpi
 *   options.<groupId>            the option as a whole
 *   options.<groupId>.<valueId>  one choice's price change
 *   tiers                        the price table as a whole
 *   tiers.<rowKey>.quantity | .price
 *   turnarounds                  the turnaround list as a whole
 *   turnarounds.<turnaroundId>   one turnaround's surcharge
 */
export function toInput(
  state: EditorState,
  id: string | null,
  library: EditorLibrary,
): BuildResult {
  const errors: Record<string, string> = {};

  if (state.name.trim() === "") errors.name = "Enter a name";
  if (state.slug.trim() === "") errors.slug = "Enter a URL slug";

  const wholeNumber = (key: "bleedMm" | "safeZoneMm" | "minDpi") => {
    const text = state[key].trim();
    if (text === "") return null;
    if (!/^\d+$/.test(text)) {
      errors[key] = "Enter a whole number";
      return null;
    }
    return Number(text);
  };
  const bleedMm = wholeNumber("bleedMm");
  const safeZoneMm = wholeNumber("safeZoneMm");
  const minDpi = wholeNumber("minDpi");

  const options: ProductInput["options"] = [];
  for (const option of state.options) {
    const group = library.optionGroups.find(
      (candidate) => candidate.id === option.groupId,
    );
    if (!group) continue;

    const values: ProductInput["options"][number]["values"] = [];
    let offeredCount = 0;
    for (const value of group.values) {
      const choice = option.choices[value.id];
      if (!choice?.offered) continue;
      offeredCount += 1;
      const amount = parseChoiceAmount(choice);
      if (amount === null) {
        errors[`options.${group.id}.${value.id}`] =
          choice.priceType === "PERCENT"
            ? "Enter a percentage, e.g. 10 or -5"
            : "Enter an amount, e.g. 4.50";
        continue;
      }
      values.push({
        optionValueId: value.id,
        isDefault: choice.isDefault,
        priceType: choice.priceType,
        amount,
      });
    }
    if (offeredCount === 0) {
      errors[`options.${group.id}`] =
        "Tick at least one choice, or remove this option";
    }
    options.push({ groupId: group.id, values });
  }

  const tiers: ProductInput["tiers"] = [];
  const seenQuantities = new Set<number>();
  let tierProblems = false;
  for (const row of state.tiers) {
    if (row.quantity.trim() === "" && row.price.trim() === "") continue;
    const quantity = parseQuantity(row.quantity);
    const price = parsePrice(row.price);
    if (quantity === null) {
      errors[`tiers.${row.key}.quantity`] = "Enter a whole number, 1 or more";
    } else if (seenQuantities.has(quantity)) {
      errors[`tiers.${row.key}.quantity`] = "This quantity is listed twice";
    }
    if (price === null) {
      errors[`tiers.${row.key}.price`] = "Enter a price, e.g. 24.00";
    }
    if (quantity === null || price === null || seenQuantities.has(quantity)) {
      tierProblems = true;
      continue;
    }
    seenQuantities.add(quantity);
    tiers.push({ quantity, price });
  }

  const turnarounds: ProductInput["turnarounds"] = [];
  for (const item of library.turnarounds) {
    const entry = state.turnarounds[item.id];
    if (!entry?.offered) continue;
    const text = entry.surcharge.trim();
    const surchargeBp = text === "" ? null : parsePercent(text);
    if (text !== "" && surchargeBp === null) {
      errors[`turnarounds.${item.id}`] = "Enter a percentage, e.g. 12.5";
      continue;
    }
    turnarounds.push({ turnaroundId: item.id, surchargeBp });
  }

  if (state.status === "PUBLISHED") {
    if (tiers.length === 0 && !tierProblems) {
      errors.tiers = "Add at least one quantity and price before publishing";
    }
    if (
      turnarounds.length === 0 &&
      !Object.keys(errors).some((key) => key.startsWith("turnarounds."))
    ) {
      errors.turnarounds = "Offer at least one turnaround before publishing";
    }
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    input: {
      id,
      name: state.name,
      slug: state.slug,
      summary: state.summary,
      description: state.description,
      status: state.status,
      badge: state.badge,
      imageUrl: state.imageUrl,
      bleedMm,
      safeZoneMm,
      minDpi,
      fileFormats: state.fileFormats,
      artworkNotes: state.artworkNotes,
      seoTitle: state.seoTitle,
      seoDescription: state.seoDescription,
      categoryIds: state.categoryIds,
      options,
      tiers,
      turnarounds,
    },
  };
}

// --- Tabs ------------------------------------------------------------------

export const TABS = [
  { id: "details", label: "Details" },
  { id: "options", label: "Options" },
  { id: "pricing", label: "Pricing" },
  { id: "artwork", label: "Artwork & SEO" },
] as const;

export type TabId = (typeof TABS)[number]["id"];

const ARTWORK_FIELDS = new Set([
  "bleedMm",
  "safeZoneMm",
  "minDpi",
  "fileFormats",
  "artworkNotes",
  "seoTitle",
  "seoDescription",
]);

/** Which tab shows the field an error belongs to. */
export function tabOfError(key: string): TabId {
  if (key.startsWith("options")) return "options";
  if (key.startsWith("tiers") || key.startsWith("turnarounds"))
    return "pricing";
  if (ARTWORK_FIELDS.has(key)) return "artwork";
  return "details";
}
