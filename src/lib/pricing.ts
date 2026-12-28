// The one place a price is calculated. Pure, so the admin preview and the
// storefront share it and always agree.
//
//   price = (base price for the quantity × (1 + sum of % options) + sum of fixed options)
//           × (1 + turnaround surcharge)
//
// Amounts are integer pence; percentages are basis points (1250 = 12.5%).

export const PRICE_TYPES = ["PERCENT", "FIXED"] as const;
export type PriceType = (typeof PRICE_TYPES)[number];

export interface PriceAdjustment {
  priceType: PriceType;
  /** Basis points for PERCENT, pence for FIXED. May be negative. */
  amount: number;
}

export function calculatePrice(
  basePrice: number,
  adjustments: readonly PriceAdjustment[],
  turnaroundSurchargeBp: number,
): number {
  let percentBp = 0;
  let fixed = 0;
  for (const adjustment of adjustments) {
    if (adjustment.priceType === "PERCENT") percentBp += adjustment.amount;
    else fixed += adjustment.amount;
  }
  const configured = basePrice * (1 + percentBp / 10_000) + fixed;
  const total = configured * (1 + turnaroundSurchargeBp / 10_000);
  return Math.max(0, Math.round(total));
}
