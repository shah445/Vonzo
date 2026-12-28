"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useBasket } from "./basket-store";

/** The header's basket button, with a live count of what is in it. */
export function BasketLink() {
  const count = useBasket().length;
  return (
    <Link
      href="/basket"
      aria-label={`Basket, ${count} ${count === 1 ? "item" : "items"}`}
      className="group inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-ink pr-1.5 pl-4 text-sm font-medium text-paper transition-colors hover:bg-ink/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
    >
      <ShoppingBag className="size-4" />
      <span className="hidden sm:inline">Basket</span>
      <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-process-yellow px-1.5 font-mono text-xs font-semibold text-ink tabular-nums">
        {count}
      </span>
    </Link>
  );
}
