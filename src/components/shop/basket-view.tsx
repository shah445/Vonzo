"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { formatMoney, formatUnitPrice } from "@/lib/money";
import { formatQuantity, type BasketLine, type BasketQuote } from "@/lib/shop";
import { cn } from "@/lib/utils";
import { quoteBasket } from "@/server/actions/basket";
import { basket, useBasket, useHydrated } from "./basket-store";
import { ProductArt } from "./product-art";
import { Notice, primaryButton } from "./section";

/** The part of a line the server needs in order to price it. */
function toRequest(lines: BasketLine[]) {
  return lines.map(({ id, slug, selection }) => ({ id, slug, selection }));
}

interface Checked {
  /** The request these answers belong to; a changed basket makes them stale. */
  requestKey: string;
  quotes: Map<string, BasketQuote>;
}

function Line({
  line,
  quote,
  stale,
}: {
  line: BasketLine;
  quote: BasketQuote | undefined;
  /** True while a changed basket is waiting for the server's prices. */
  stale: boolean;
}) {
  const unavailable = quote?.available === false;
  const snapshot = quote?.available ? quote.snapshot : line.snapshot;
  const quantities = quote?.available ? quote.quantities : null;
  const quantity = line.selection.quantity;

  return (
    <li className="flex gap-4 py-6 sm:gap-6">
      <Link
        href={`/products/${line.slug}`}
        tabIndex={-1}
        aria-hidden="true"
        className="shrink-0"
      >
        <ProductArt
          name={snapshot.name}
          slug={line.slug}
          categorySlugs={snapshot.categorySlugs}
          imageUrl={snapshot.imageUrl}
          className="size-20 rounded-lg sm:size-28"
        />
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-1">
          <h2 className="font-display text-xl leading-tight font-bold tracking-tight sm:text-2xl">
            <Link
              href={`/products/${line.slug}`}
              className="underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              {snapshot.name}
            </Link>
          </h2>
          {unavailable ? (
            <p className="rounded-full bg-paper-deep px-3 py-1 text-xs font-medium text-ink-soft">
              No longer available
            </p>
          ) : (
            <p
              className={cn(
                "text-right transition-opacity",
                stale && "opacity-40",
              )}
            >
              <span className="block font-display text-2xl leading-none font-bold tracking-tight tabular-nums">
                {formatMoney(snapshot.price)}
              </span>
              {quantity > 1 ? (
                <span className="mt-1 block font-mono text-[0.6875rem] text-ink-faint">
                  {formatUnitPrice(snapshot.price / quantity)} each
                </span>
              ) : null}
            </p>
          )}
        </div>

        <dl className="mt-2 space-y-0.5 text-sm text-ink-soft">
          {snapshot.details.map((detail) => (
            <div key={detail.name} className="flex gap-1.5">
              <dt className="text-ink-faint">{detail.name}:</dt>
              <dd>{detail.value}</dd>
            </div>
          ))}
          <div className="flex gap-1.5">
            <dt className="text-ink-faint">Turnaround:</dt>
            <dd>{snapshot.turnaround}</dd>
          </div>
        </dl>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
          {unavailable ? (
            <p className="text-sm text-ink-soft">
              This product or one of its options has changed. Remove it and add
              it again to see the current price.
            </p>
          ) : (
            <label className="flex items-center gap-2 text-sm">
              <span className="text-ink-faint">Quantity</span>
              <select
                value={quantity}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  basket.update(line.id, (current) => ({
                    ...current,
                    selection: { ...current.selection, quantity: next },
                  }));
                }}
                className="h-9 rounded-full border border-rule bg-card pr-8 pl-3.5 font-mono text-sm tabular-nums transition-colors hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                {(quantities ?? [quantity]).map((value) => (
                  <option key={value} value={value}>
                    {formatQuantity(value)}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button
            type="button"
            onClick={() => basket.remove(line.id)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft underline-offset-4 transition-colors hover:text-magenta-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <Trash2 aria-hidden="true" className="size-4" />
            Remove
            <span className="sr-only"> {snapshot.name}</span>
          </button>
        </div>
      </div>
    </li>
  );
}

/** The basket page's contents: lines, live prices from the server, and a total. */
export function BasketView() {
  const hydrated = useHydrated();
  const lines = useBasket();
  const [checked, setChecked] = useState<Checked | null>(null);
  const [failed, setFailed] = useState(false);

  const requestKey = JSON.stringify(toRequest(lines));

  useEffect(() => {
    const request: unknown = JSON.parse(requestKey);
    if (!Array.isArray(request) || request.length === 0) return;

    let cancelled = false;
    quoteBasket(request)
      .then((quotes) => {
        if (cancelled) return;
        setFailed(false);
        setChecked({
          requestKey,
          quotes: new Map(quotes.map((quote) => [quote.id, quote])),
        });
        // Remember what the server said, so the next visit starts out right.
        basket.refresh(
          new Map(
            quotes.flatMap((quote) =>
              quote.available ? [[quote.id, quote.snapshot] as const] : [],
            ),
          ),
        );
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [requestKey]);

  if (!hydrated) {
    return (
      <div aria-hidden="true" className="mt-10 animate-pulse space-y-4">
        <div className="h-28 rounded-xl bg-paper-deep" />
        <div className="h-28 rounded-xl bg-paper-deep" />
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <Notice
        title="Your basket is empty"
        body="Configure a product and it will appear here with its price."
      >
        <Link href="/products" className={primaryButton}>
          Browse products
        </Link>
      </Notice>
    );
  }

  const fresh = checked?.requestKey === requestKey ? checked.quotes : null;
  // Before the first answer the remembered prices are shown as they are;
  // after a change they are dimmed until the new ones arrive.
  const stale = checked !== null && fresh === null;

  let subtotal = 0;
  let orderable = 0;
  for (const line of lines) {
    const quote = fresh?.get(line.id);
    if (quote?.available === false) continue;
    subtotal += quote?.available ? quote.snapshot.price : line.snapshot.price;
    orderable += 1;
  }

  return (
    <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-14">
      <div>
        {failed ? (
          <p
            role="alert"
            className="mb-2 rounded-lg bg-paper-deep p-4 text-sm text-ink-soft"
          >
            Prices could not be checked just now. They are shown as they were
            when you added each item.
          </p>
        ) : null}
        <ul className="divide-y divide-rule border-y border-rule">
          {lines.map((line) => (
            <Line
              key={line.id}
              line={line}
              quote={fresh?.get(line.id)}
              stale={stale}
            />
          ))}
        </ul>
        <button
          type="button"
          onClick={() => basket.clear()}
          className="mt-5 text-sm font-medium text-ink-soft underline underline-offset-4 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          Empty basket
        </button>
      </div>

      <aside
        aria-label="Order summary"
        className="rounded-2xl bg-ink p-6 text-paper lg:sticky lg:top-36"
      >
        <h2 className="font-mono text-[0.6875rem] tracking-[0.18em] text-paper/60 uppercase">
          Order summary
        </h2>
        <dl className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-paper/70">
              {orderable} {orderable === 1 ? "item" : "items"}
            </dt>
            <dd
              className={cn(
                "font-mono tabular-nums transition-opacity",
                stale && "opacity-40",
              )}
            >
              {formatMoney(subtotal)}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 border-t border-paper/20 pt-4">
            <dt className="font-medium">Subtotal</dt>
            <dd
              data-testid="subtotal"
              className={cn(
                "font-display text-4xl leading-none font-extrabold tracking-tight tabular-nums transition-opacity",
                stale && "opacity-40",
              )}
            >
              {formatMoney(subtotal)}
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-paper/60">
          Excluding VAT. Delivery and VAT are added at checkout.
        </p>

        <button
          type="button"
          disabled
          className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full bg-process-yellow px-6 text-sm font-semibold text-ink disabled:opacity-50"
        >
          Checkout
        </button>
        <p className="mt-3 text-center text-xs text-paper/60">
          Online checkout is not open yet.
        </p>
      </aside>
    </div>
  );
}
