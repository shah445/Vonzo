"use server";

import { z } from "zod";
import { snapshotSelection, type BasketQuote } from "@/lib/shop";
import { getShopProduct } from "@/server/shop";

// The basket lives in the customer's browser, so nothing in it is trusted.
// This re-reads each product and works the price out again; the page shows
// what comes back, not what the browser remembered.

const requestSchema = z
  .array(
    z.object({
      id: z.string().min(1).max(64),
      slug: z.string().min(1).max(120),
      selection: z.object({
        options: z.record(z.string().max(64), z.string().max(64)),
        quantity: z.number().int().positive(),
        turnaroundId: z.string().min(1).max(64),
      }),
    }),
  )
  .max(50);

export async function quoteBasket(input: unknown): Promise<BasketQuote[]> {
  const parsed = requestSchema.safeParse(input);
  if (!parsed.success) return [];

  return Promise.all(
    parsed.data.map(async (line): Promise<BasketQuote> => {
      const product = await getShopProduct(line.slug);
      const snapshot = product
        ? snapshotSelection(product, line.selection)
        : null;
      if (!product || !snapshot) return { id: line.id, available: false };
      return {
        id: line.id,
        available: true,
        snapshot,
        quantities: product.tiers.map((tier) => tier.quantity),
      };
    }),
  );
}
