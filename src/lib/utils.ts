import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** "Flyers & Leaflets" -> "flyers-and-leaflets" */
export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/** "1 working day", "3–4 working days", "Same day" */
export function describeDays(minDays: number, maxDays: number): string {
  if (maxDays === 0) return "Same day";
  if (minDays === maxDays) {
    return `${minDays} working day${minDays === 1 ? "" : "s"}`;
  }
  return `${minDays}–${maxDays} working days`;
}
