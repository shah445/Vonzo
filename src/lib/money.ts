import { siteConfig } from "./config";

// Money is held as integer minor units (pence); percentages as basis points
// (1250 = 12.5%). These helpers convert to and from what people type.

const moneyFormat = new Intl.NumberFormat(siteConfig.locale, {
  style: "currency",
  currency: siteConfig.currency,
});

export const currencySymbol =
  moneyFormat.formatToParts(0).find((part) => part.type === "currency")
    ?.value ?? siteConfig.currency;

export function formatMoney(minor: number): string {
  return moneyFormat.format(minor / 100);
}

const unitFormat = new Intl.NumberFormat(siteConfig.locale, {
  style: "currency",
  currency: siteConfig.currency,
  minimumFractionDigits: 2,
  maximumFractionDigits: 4,
});

/** Price of one item, where fractions of a penny matter: 1.6 -> "£0.016". */
export function formatUnitPrice(minor: number): string {
  return unitFormat.format(minor / 100);
}

const NUMBER_PATTERN = /^-?\d+(\.\d{1,2})?$/;

function parseHundredths(text: string): number | null {
  const cleaned = text.trim().replace(/[,\s]/g, "");
  if (!NUMBER_PATTERN.test(cleaned)) return null;
  return Math.round(Number(cleaned) * 100);
}

/** "12.50" -> 1250. Null when the text is not an amount with up to 2 decimals. */
export function parseMoney(text: string): number | null {
  return parseHundredths(text.replace(currencySymbol, ""));
}

/** 1250 -> "12.50" */
export function moneyToInput(minor: number): string {
  return (minor / 100).toFixed(2);
}

/** "12.5" -> 1250 basis points. Null when the text is not a percentage. */
export function parsePercent(text: string): number | null {
  return parseHundredths(text.replace("%", ""));
}

/** 1250 -> "12.5" */
export function percentToInput(basisPoints: number): string {
  return String(basisPoints / 100);
}

/** 1250 -> "+12.5%" */
export function formatPercent(basisPoints: number): string {
  const sign = basisPoints > 0 ? "+" : "";
  return `${sign}${basisPoints / 100}%`;
}
