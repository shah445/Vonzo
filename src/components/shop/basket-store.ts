"use client";

import { useSyncExternalStore } from "react";
import type { BasketLine, BasketSnapshot } from "@/lib/shop";

// The basket is kept in the browser's localStorage: there are no customer
// accounts yet, and this survives a refresh and syncs between tabs. Prices in
// it are only a memory of what was shown; the basket page asks the server.

const STORAGE_KEY = "print-shop.basket.v1";
const EMPTY: BasketLine[] = [];

/** The parsed basket, or null when storage has to be read (again). */
let lines: BasketLine[] | null = null;
const listeners = new Set<() => void>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Guards against anything else that ended up under the storage key. */
function isLine(value: unknown): value is BasketLine {
  if (!isRecord(value)) return false;
  const { selection, snapshot } = value;
  return (
    typeof value.id === "string" &&
    typeof value.productId === "string" &&
    typeof value.slug === "string" &&
    isRecord(selection) &&
    isRecord(selection.options) &&
    typeof selection.quantity === "number" &&
    typeof selection.turnaroundId === "string" &&
    isRecord(snapshot) &&
    typeof snapshot.name === "string" &&
    typeof snapshot.price === "number" &&
    typeof snapshot.turnaround === "string" &&
    Array.isArray(snapshot.details) &&
    Array.isArray(snapshot.categorySlugs)
  );
}

function load(): BasketLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (!Array.isArray(parsed)) return EMPTY;
    const valid = parsed.filter(isLine);
    return valid.length > 0 ? valid : EMPTY;
  } catch {
    return EMPTY;
  }
}

function getSnapshot(): BasketLine[] {
  lines ??= load();
  return lines;
}

function getServerSnapshot(): BasketLine[] {
  return EMPTY;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  // Another tab changed the basket.
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      lines = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function write(next: BasketLine[]): void {
  lines = next.length > 0 ? next : EMPTY;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage is full or blocked: the basket still works until the tab closes.
  }
  for (const listener of listeners) listener();
}

export const basket = {
  add(line: BasketLine): void {
    write([...getSnapshot(), line]);
  },
  remove(id: string): void {
    write(getSnapshot().filter((line) => line.id !== id));
  },
  update(id: string, change: (line: BasketLine) => BasketLine): void {
    write(getSnapshot().map((line) => (line.id === id ? change(line) : line)));
  },
  /** Replaces remembered details with what the server confirmed. */
  refresh(snapshots: Map<string, BasketSnapshot>): void {
    const current = getSnapshot();
    const next = current.map((line) => {
      const snapshot = snapshots.get(line.id);
      return snapshot ? { ...line, snapshot } : line;
    });
    // Nothing to save when the server agreed with what was remembered.
    if (JSON.stringify(next) !== JSON.stringify(current)) write(next);
  },
  clear(): void {
    write([]);
  },
};

/** The basket's lines. Empty on the server and until the page has hydrated. */
export function useBasket(): BasketLine[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

const never = () => () => {};

/** False on the server and while hydrating; true once the browser's basket is readable. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
}
