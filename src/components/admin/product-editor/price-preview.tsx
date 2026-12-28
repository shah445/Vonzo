"use client";

import { useState } from "react";
import { Select } from "@/components/ui/form";
import { Card, CardBody, CardHeader } from "@/components/ui/layout";
import { formatMoney, formatUnitPrice } from "@/lib/money";
import { calculatePrice } from "@/lib/pricing";
import type { PricingSnapshot } from "./state";

/**
 * The price table a customer would see for a chosen specification, worked
 * out from what is on the page right now, saved or not.
 */
export function PricePreview({ pricing }: { pricing: PricingSnapshot }) {
  // Group id -> chosen value id. Anything not chosen here uses the default.
  const [picked, setPicked] = useState<Record<string, string>>({});

  const selections = pricing.options.map((option) => {
    const chosen =
      option.choices.find((choice) => choice.id === picked[option.groupId]) ??
      option.choices.find((choice) => choice.isDefault) ??
      option.choices[0];
    return { option, chosen };
  });
  const adjustments = selections.map(({ chosen }) => chosen);

  const ready = pricing.tiers.length > 0 && pricing.turnarounds.length > 0;

  return (
    <Card>
      <CardHeader
        title="Price preview"
        description="What customers will pay, excluding VAT. Updates as you type."
      />
      <CardBody className="space-y-4">
        {!ready ? (
          <p className="text-sm text-zinc-500">
            Add at least one quantity with a price and tick one turnaround to
            see prices here.
          </p>
        ) : (
          <>
            {selections.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {selections.map(({ option, chosen }) => (
                  <label key={option.groupId} className="block">
                    <span className="mb-1 block text-xs font-medium text-zinc-500">
                      {option.name}
                    </span>
                    <Select
                      value={chosen.id}
                      onChange={(event) =>
                        setPicked((current) => ({
                          ...current,
                          [option.groupId]: event.target.value,
                        }))
                      }
                      className="h-9"
                    >
                      {option.choices.map((choice) => (
                        <option key={choice.id} value={choice.id}>
                          {choice.label}
                        </option>
                      ))}
                    </Select>
                  </label>
                ))}
              </div>
            ) : null}

            <div className="overflow-x-auto rounded-lg border border-zinc-200">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-zinc-50 text-left text-xs font-medium tracking-wide text-zinc-500 uppercase">
                    <th scope="col" className="px-4 py-2.5">
                      Quantity
                    </th>
                    {pricing.turnarounds.map((turnaround) => (
                      <th
                        key={turnaround.id}
                        scope="col"
                        className="px-4 py-2.5 text-right"
                      >
                        {turnaround.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pricing.tiers.map((tier) => (
                    <tr
                      key={tier.quantity}
                      className="border-t border-zinc-100"
                    >
                      <th
                        scope="row"
                        className="px-4 py-2.5 text-left font-medium text-zinc-900 tabular-nums"
                      >
                        {tier.quantity.toLocaleString("en-GB")}
                      </th>
                      {pricing.turnarounds.map((turnaround) => {
                        const price = calculatePrice(
                          tier.price,
                          adjustments,
                          turnaround.surchargeBp,
                        );
                        return (
                          <td
                            key={turnaround.id}
                            className="px-4 py-2.5 text-right tabular-nums"
                          >
                            <span className="block font-medium text-zinc-900">
                              {formatMoney(price)}
                            </span>
                            <span className="block text-xs text-zinc-500">
                              {formatUnitPrice(price / tier.quantity)} each
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </CardBody>
    </Card>
  );
}
