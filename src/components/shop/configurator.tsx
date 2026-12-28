"use client";

import { ArrowRight, Check, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { formatMoney, formatUnitPrice } from "@/lib/money";
import { calculatePrice } from "@/lib/pricing";
import {
  chosenChoices,
  defaultSelection,
  formatQuantity,
  priceSelection,
  snapshotSelection,
  type Selection,
  type ShopProduct,
} from "@/lib/shop";
import { cn, describeDays } from "@/lib/utils";
import { basket } from "./basket-store";

/** crypto.randomUUID needs a secure page; plain http on a LAN address is not one. */
function newId(): string {
  return typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

function StepHeading({
  step,
  title,
  hint,
}: {
  step: number;
  title: string;
  hint?: string | null;
}) {
  return (
    <span className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
      <span className="font-mono text-xs font-medium text-ink-faint tabular-nums">
        {String(step).padStart(2, "0")}
      </span>
      <span className="font-display text-xl font-bold tracking-tight">
        {title}
      </span>
      {hint ? <span className="text-sm text-ink-faint">{hint}</span> : null}
    </span>
  );
}

/** "+£2.40", "−£1.10" or "Same price": what switching to a choice would do. */
function describeDifference(difference: number): string {
  if (difference === 0) return "Same price";
  const amount = formatMoney(Math.abs(difference));
  return difference > 0 ? `+${amount}` : `−${amount}`;
}

/**
 * The product page's order form: pick a choice for every option, then a cell
 * in the quantity × turnaround grid. The price is worked out here as choices
 * change, with the same function the server uses to check the basket.
 */
export function Configurator({ product }: { product: ShopProduct }) {
  const initial = defaultSelection(product);
  const [picked, setPicked] = useState<Selection | null>(initial);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 4000);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  // If the catalog changed under an open page, a remembered choice may no
  // longer exist; fall back to the defaults instead of showing no price.
  const selection =
    picked && priceSelection(product, picked) !== null ? picked : initial;
  const price = selection ? priceSelection(product, selection) : null;
  const chosen = selection ? chosenChoices(product, selection.options) : null;

  if (!selection || price === null || !chosen) {
    return (
      <div className="rounded-xl border border-rule bg-card p-6">
        <p className="font-display text-xl font-bold tracking-tight">
          Currently unavailable
        </p>
        <p className="mt-1.5 text-sm text-ink-soft">
          This product cannot be ordered online at the moment.
        </p>
      </div>
    );
  }

  const turnaround = product.turnarounds.find(
    (item) => item.id === selection.turnaroundId,
  )!;
  const adjustments = chosen.map(({ choice }) => choice);
  const change = (next: Partial<Selection>) => {
    setPicked({ ...selection, ...next });
    setJustAdded(false);
  };

  const addToBasket = () => {
    const snapshot = snapshotSelection(product, selection);
    if (!snapshot) return;
    basket.add({
      id: newId(),
      productId: product.id,
      slug: product.slug,
      selection,
      snapshot,
    });
    setJustAdded(true);
  };

  return (
    <div className="space-y-9">
      {product.options.map((option, index) => (
        <fieldset key={option.groupId}>
          <legend className="mb-3.5">
            <StepHeading
              step={index + 1}
              title={option.name}
              hint={option.helpText}
            />
          </legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {option.choices.map((choice) => {
              const selected = selection.options[option.groupId] === choice.id;
              const priceWith = priceSelection(product, {
                ...selection,
                options: { ...selection.options, [option.groupId]: choice.id },
              });
              return (
                <label
                  key={choice.id}
                  className="group flex min-h-16 cursor-pointer flex-col justify-center rounded-lg border border-rule bg-card px-3.5 py-2.5 transition-colors hover:border-ink has-checked:border-ink has-checked:bg-ink has-checked:text-paper has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink"
                >
                  <input
                    type="radio"
                    name={`option-${option.groupId}`}
                    value={choice.id}
                    checked={selected}
                    onChange={() =>
                      change({
                        options: {
                          ...selection.options,
                          [option.groupId]: choice.id,
                        },
                      })
                    }
                    className="sr-only"
                  />
                  <span className="text-sm leading-snug font-medium">
                    {choice.label}
                  </span>
                  <span className="mt-0.5 flex items-center gap-1 font-mono text-[0.6875rem] text-ink-faint group-has-checked:text-paper/70">
                    {selected ? (
                      <>
                        <Check aria-hidden="true" className="size-3" />
                        Selected
                      </>
                    ) : priceWith === null ? null : (
                      describeDifference(priceWith - price)
                    )}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}

      <section aria-labelledby="price-grid-heading">
        <h2 id="price-grid-heading" className="mb-3.5">
          <StepHeading
            step={product.options.length + 1}
            title="Quantity and turnaround"
            hint="Pick a price"
          />
        </h2>
        <div className="overflow-x-auto rounded-xl border border-rule bg-card">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>
                <th
                  scope="col"
                  className="px-3 py-3 text-left align-bottom font-mono text-[0.6875rem] font-medium tracking-[0.14em] text-ink-faint uppercase sm:px-4"
                >
                  Quantity
                </th>
                {product.turnarounds.map((item) => (
                  <th
                    key={item.id}
                    scope="col"
                    className="px-2 py-3 text-right align-bottom font-normal sm:px-3 sm:whitespace-nowrap"
                  >
                    <span
                      className={cn(
                        "inline-block border-b-2 font-display text-base font-bold tracking-tight",
                        item.id === selection.turnaroundId
                          ? "border-process-magenta"
                          : "border-transparent",
                      )}
                    >
                      {item.name}
                    </span>
                    <span className="block font-mono text-[0.625rem] leading-tight text-ink-faint sm:text-[0.6875rem]">
                      {describeDays(item.minDays, item.maxDays)}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {product.tiers.map((tier) => {
                const rowSelected = tier.quantity === selection.quantity;
                return (
                  <tr key={tier.quantity} className="border-t border-rule">
                    <th
                      scope="row"
                      className={cn(
                        "px-3 py-1 text-left font-mono tabular-nums sm:px-4",
                        rowSelected ? "font-bold" : "font-medium",
                      )}
                    >
                      {formatQuantity(tier.quantity)}
                    </th>
                    {product.turnarounds.map((item) => {
                      const cellPrice = calculatePrice(
                        tier.price,
                        adjustments,
                        item.surchargeBp,
                      );
                      const selected =
                        rowSelected && item.id === selection.turnaroundId;
                      return (
                        <td key={item.id} className="p-1">
                          <button
                            type="button"
                            aria-pressed={selected}
                            aria-label={`${formatQuantity(tier.quantity)}, ${item.name}, ${formatMoney(cellPrice)}`}
                            onClick={() =>
                              change({
                                quantity: tier.quantity,
                                turnaroundId: item.id,
                              })
                            }
                            className={cn(
                              "w-full rounded-md px-2 py-2.5 text-right font-mono text-[0.8125rem] whitespace-nowrap tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink sm:px-3 sm:text-sm",
                              selected
                                ? "bg-ink font-semibold text-paper"
                                : "text-ink hover:bg-paper-deep",
                            )}
                          >
                            {formatMoney(cellPrice)}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Stays in view while the options above are changed. */}
      <div className="sticky bottom-3 z-30 rounded-2xl bg-ink px-4 py-3.5 text-paper shadow-[0_24px_40px_-20px_rgb(23_19_15/0.7)] sm:px-6 sm:py-4">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="truncate font-mono text-[0.6875rem] tracking-[0.1em] text-paper/60 uppercase">
              Qty {formatQuantity(selection.quantity)} · {turnaround.name},{" "}
              {describeDays(turnaround.minDays, turnaround.maxDays)}
            </p>
            <p className="mt-1.5 flex items-baseline gap-2">
              <span
                data-testid="price"
                className="font-display text-3xl leading-none font-extrabold tracking-tight tabular-nums sm:text-4xl"
              >
                {formatMoney(price)}
              </span>
              <span className="text-xs whitespace-nowrap text-paper/60 sm:text-sm">
                ex VAT
                {selection.quantity > 1 ? (
                  <span className="hidden sm:inline">
                    {" · "}
                    {formatUnitPrice(price / selection.quantity)} each
                  </span>
                ) : null}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={addToBasket}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-process-yellow px-5 text-sm font-semibold text-ink transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-process-yellow sm:h-12 sm:px-6"
          >
            {justAdded ? (
              <Check aria-hidden="true" className="size-4" />
            ) : (
              <ShoppingBag aria-hidden="true" className="size-4" />
            )}
            {justAdded ? "Added" : "Add to basket"}
          </button>
        </div>

        <div aria-live="polite">
          {justAdded ? (
            <p className="mt-3 border-t border-paper/20 pt-3 text-sm">
              <Link
                href="/basket"
                className="inline-flex items-center gap-1.5 font-medium text-process-yellow underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-process-yellow"
              >
                In your basket. View basket
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
