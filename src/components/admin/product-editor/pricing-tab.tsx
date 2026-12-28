"use client";

import { Clock, Plus, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, buttonStyles } from "@/components/ui/button";
import { AffixInput, Checkbox, Input } from "@/components/ui/form";
import {
  Badge,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
} from "@/components/ui/layout";
import {
  currencySymbol,
  formatPercent,
  formatUnitPrice,
  percentToInput,
} from "@/lib/money";
import { describeDays } from "@/lib/utils";
import { PricePreview } from "./price-preview";
import {
  newTier,
  parsePrice,
  parseQuantity,
  readPricing,
  type TabProps,
  type TierState,
  type TurnaroundState,
} from "./state";

const QUANTITY_PRESETS = [
  { label: "Small format", quantities: [50, 100, 250, 500, 1000, 2500] },
  { label: "Large format", quantities: [1, 2, 5, 10, 25] },
];

export function PricingTab({ state, update, errors, library }: TabProps) {
  const [focusKey, setFocusKey] = useState<string | null>(null);
  const [bulkText, setBulkText] = useState("");

  function setTiers(change: (tiers: TierState[]) => TierState[]) {
    update((current) => ({ ...current, tiers: change(current.tiers) }));
  }

  function addRow() {
    const row = newTier();
    setTiers((tiers) => [...tiers, row]);
    setFocusKey(row.key);
  }

  /** Adds a blank-priced row for each quantity that is not already listed. */
  function addQuantities(quantities: number[]) {
    setTiers((tiers) => {
      const listed = new Set(tiers.map((row) => parseQuantity(row.quantity)));
      const additions = [...new Set(quantities)]
        .filter((quantity) => !listed.has(quantity))
        .map((quantity) => newTier(String(quantity)));
      return [
        ...tiers.filter((row) => row.quantity.trim() || row.price.trim()),
        ...additions,
      ];
    });
  }

  function addBulk() {
    const quantities = bulkText
      .split(/[\s,;]+/)
      .map(parseQuantity)
      .filter((quantity): quantity is number => quantity !== null);
    if (quantities.length > 0) addQuantities(quantities);
    setBulkText("");
  }

  function setTurnaround(id: string, patch: Partial<TurnaroundState>) {
    update((current) => ({
      ...current,
      turnarounds: {
        ...current.turnarounds,
        [id]: {
          ...(current.turnarounds[id] ?? { offered: false, surcharge: "" }),
          ...patch,
        },
      },
    }));
  }

  // Switched-off turnarounds only show while this product still offers them.
  const turnarounds = library.turnarounds.filter(
    (item) => item.isActive || state.turnarounds[item.id]?.offered,
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader
          title="Quantities and base prices"
          description="The price of each quantity before options and turnaround change it, excluding VAT."
        />
        <CardBody className="space-y-4">
          {errors.tiers ? (
            <p className="text-sm text-red-600">{errors.tiers}</p>
          ) : null}

          {state.tiers.length === 0 ? (
            <div className="rounded-lg border border-dashed border-zinc-300 px-4 py-6 text-center">
              <p className="text-sm text-zinc-600">
                Start from a common set of quantities, or add your own.
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {QUANTITY_PRESETS.map((preset) => (
                  <Button
                    key={preset.label}
                    size="sm"
                    onClick={() => addQuantities(preset.quantities)}
                  >
                    {preset.label}: {preset.quantities.join(", ")}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-[8rem_10rem_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-2 text-sm">
              <span className="text-xs font-medium tracking-wide text-zinc-500 uppercase">
                Quantity
              </span>
              <span className="text-xs font-medium tracking-wide text-zinc-500 uppercase">
                Base price
              </span>
              <span className="text-xs font-medium tracking-wide text-zinc-500 uppercase">
                Each
              </span>
              <span />

              {state.tiers.map((row, index) => {
                const quantity = parseQuantity(row.quantity);
                const price = parsePrice(row.price);
                const quantityError = errors[`tiers.${row.key}.quantity`];
                const priceError = errors[`tiers.${row.key}.price`];
                const isLast = index === state.tiers.length - 1;
                const change = (patch: Partial<TierState>) =>
                  setTiers((tiers) =>
                    tiers.map((item) =>
                      item.key === row.key ? { ...item, ...patch } : item,
                    ),
                  );

                return (
                  <div
                    key={row.key}
                    className="col-span-4 grid grid-cols-subgrid"
                  >
                    <div>
                      <Input
                        value={row.quantity}
                        onChange={(event) =>
                          change({ quantity: event.target.value })
                        }
                        inputMode="numeric"
                        placeholder="250"
                        aria-label={`Quantity, row ${index + 1}`}
                        aria-invalid={Boolean(quantityError)}
                        autoFocus={row.key === focusKey}
                        className="h-9"
                      />
                      {quantityError ? (
                        <p className="mt-1 text-xs text-red-600">
                          {quantityError}
                        </p>
                      ) : null}
                    </div>
                    <div>
                      <AffixInput
                        value={row.price}
                        onChange={(event) =>
                          change({ price: event.target.value })
                        }
                        onKeyDown={(event) => {
                          // Enter on the last row starts the next one.
                          if (event.key === "Enter" && isLast) {
                            event.preventDefault();
                            addRow();
                          }
                        }}
                        inputMode="decimal"
                        prefix={currencySymbol}
                        placeholder="0.00"
                        aria-label={`Base price, row ${index + 1}`}
                        aria-invalid={Boolean(priceError)}
                        inputClassName="h-9"
                      />
                      {priceError ? (
                        <p className="mt-1 text-xs text-red-600">
                          {priceError}
                        </p>
                      ) : null}
                    </div>
                    <span className="flex h-9 items-center text-zinc-500 tabular-nums">
                      {quantity !== null && price !== null
                        ? formatUnitPrice(price / quantity)
                        : "—"}
                    </span>
                    <Button
                      variant="dangerGhost"
                      size="icon"
                      aria-label={`Remove row ${index + 1}`}
                      title="Remove"
                      onClick={() =>
                        setTiers((tiers) =>
                          tiers.filter((item) => item.key !== row.key),
                        )
                      }
                    >
                      <X />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 border-t border-zinc-100 pt-4">
            <Button size="sm" onClick={addRow}>
              <Plus />
              Add quantity
            </Button>
            <span className="text-sm text-zinc-400">or add several:</span>
            <Input
              value={bulkText}
              onChange={(event) => setBulkText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addBulk();
                }
              }}
              placeholder="50, 100, 250, 500"
              aria-label="Quantities to add, separated by commas"
              className="h-8 w-48"
            />
            <Button size="sm" onClick={addBulk} disabled={!bulkText.trim()}>
              Add
            </Button>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Turnarounds"
          description="The production speeds this product can be ordered on."
          action={
            <Link
              href="/admin/turnarounds"
              className="text-sm font-medium text-brand-600 hover:text-brand-700"
            >
              Manage turnarounds
            </Link>
          }
        />
        {turnarounds.length === 0 ? (
          <EmptyState
            icon={<Clock />}
            title="No turnarounds yet"
            description="Create your standard service and any faster ones, then come back; your changes here are kept."
            action={
              <Link
                href="/admin/turnarounds/new"
                className={buttonStyles({ variant: "primary" })}
              >
                <Plus />
                New turnaround
              </Link>
            }
          />
        ) : (
          <CardBody className="p-0">
            {errors.turnarounds ? (
              <p className="border-b border-red-100 bg-red-50 px-5 py-2 text-sm text-red-700">
                {errors.turnarounds}
              </p>
            ) : null}
            <ul className="divide-y divide-zinc-100">
              {turnarounds.map((item) => {
                const entry = state.turnarounds[item.id];
                const offered = entry?.offered ?? false;
                const error = errors[`turnarounds.${item.id}`];
                return (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3"
                  >
                    <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                      <Checkbox
                        checked={offered}
                        onChange={(event) =>
                          setTurnaround(item.id, {
                            offered: event.target.checked,
                          })
                        }
                      />
                      <span className="min-w-0">
                        <span className="flex items-center gap-2 text-sm font-medium text-zinc-900">
                          {item.name}
                          {item.isActive ? null : <Badge>Off</Badge>}
                        </span>
                        <span className="block text-sm text-zinc-500">
                          {describeDays(item.minDays, item.maxDays)}
                        </span>
                      </span>
                    </label>
                    <div className="w-44">
                      <AffixInput
                        value={entry?.surcharge ?? ""}
                        disabled={!offered}
                        onChange={(event) =>
                          setTurnaround(item.id, {
                            surcharge: event.target.value,
                          })
                        }
                        inputMode="decimal"
                        suffix="%"
                        placeholder={percentToInput(item.surchargeBp)}
                        aria-label={`Price change for ${item.name} on this product`}
                        aria-invalid={Boolean(error)}
                        inputClassName="h-9"
                      />
                      <p
                        className={
                          error
                            ? "mt-1 text-xs text-red-600"
                            : "mt-1 text-xs text-zinc-500"
                        }
                      >
                        {error ??
                          `Blank = default (${
                            item.surchargeBp === 0
                              ? "no change"
                              : formatPercent(item.surchargeBp)
                          })`}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </CardBody>
        )}
      </Card>

      <PricePreview pricing={readPricing(state, library)} />
    </div>
  );
}
