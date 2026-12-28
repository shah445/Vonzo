/** Shop-wide settings. Change the name and currency here. */
export const siteConfig = {
  name: "Print Shop",
  currency: "GBP",
  locale: "en-GB",
} as const;

/** Cache tag for catalog data. Admin changes expire it; the storefront will read with it. */
export const CATALOG_TAG = "catalog";
