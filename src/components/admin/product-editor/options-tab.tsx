"use client";

import {
  ChevronDown,
  ChevronUp,
  Plus,
  SlidersHorizontal,
  X,
} from "lucide-react";
import Link from "next/link";
import { Button, buttonStyles } from "@/components/ui/button";
import { AffixInput, Checkbox, Select } from "@/components/ui/form";
import { Card, CardBody, CardHeader, EmptyState } from "@/components/ui/layout";
import { currencySymbol } from "@/lib/money";
import type { PriceType } from "@/lib/pricing";
import type { EditorLibrary } from "@/lib/product-editor";
import { cn } from "@/lib/utils";
import type { ChoiceState, OptionState, TabProps } from "./state";

type Group = EditorLibrary["optionGroups"][number];

const NEW_CHOICE: ChoiceState = {
  offered: true,
  isDefault: false,
  priceType: "PERCENT",
  amount: "",
};

/** Makes sure exactly one offered choice is the default, keeping the current one if it can. */
function withOneDefault(option: OptionState, group: Group): OptionState {
  const offered = group.values.filter(
    (value) => option.choices[value.id]?.offered,
  );
  const current = offered.find((value) => option.choices[value.id]?.isDefault);
  const defaultId = current?.id ?? offered[0]?.id;

  const choices: OptionState["choices"] = {};
  for (const [valueId, choice] of Object.entries(option.choices)) {
    choices[valueId] = { ...choice, isDefault: valueId === defaultId };
  }
  return { ...option, choices };
}

export function OptionsTab({ state, update, errors, library }: TabProps) {
  const attached = new Set(state.options.map((option) => option.groupId));
  const available = library.optionGroups.filter(
    (group) => !attached.has(group.id),
  );

  function setOptions(change: (options: OptionState[]) => OptionState[]) {
    update((current) => ({ ...current, options: change(current.options) }));
  }

  function attach(group: Group) {
    // Starts with every choice offered and the first as default; the usual
    // edit is then to untick the few that do not apply.
    const choices: OptionState["choices"] = {};
    group.values.forEach((value, index) => {
      choices[value.id] = { ...NEW_CHOICE, isDefault: index === 0 };
    });
    setOptions((options) => [...options, { groupId: group.id, choices }]);
  }

  function changeOption(
    group: Group,
    change: (option: OptionState) => OptionState,
  ) {
    setOptions((options) =>
      options.map((option) =>
        option.groupId === group.id
          ? withOneDefault(change(option), group)
          : option,
      ),
    );
  }

  function changeChoice(
    group: Group,
    valueId: string,
    patch: Partial<ChoiceState>,
  ) {
    changeOption(group, (option) => ({
      ...option,
      choices: {
        ...option.choices,
        [valueId]: {
          ...(option.choices[valueId] ?? { ...NEW_CHOICE, offered: false }),
          ...patch,
        },
      },
    }));
  }

  function setAllOffered(group: Group, offered: boolean) {
    changeOption(group, (option) => {
      const choices: OptionState["choices"] = { ...option.choices };
      for (const value of group.values) {
        choices[value.id] = {
          ...(choices[value.id] ?? NEW_CHOICE),
          offered,
        };
      }
      return { ...option, choices };
    });
  }

  function move(index: number, offset: -1 | 1) {
    setOptions((options) => {
      const target = index + offset;
      if (target < 0 || target >= options.length) return options;
      const next = [...options];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  if (library.optionGroups.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={<SlidersHorizontal />}
          title="Your option library is empty"
          description="Options such as Size and Paper are defined once in the library, then attached to products here."
          action={
            <Link
              href="/admin/options/new"
              className={buttonStyles({ variant: "primary" })}
            >
              <Plus />
              New option
            </Link>
          }
        />
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader
          title="Add an option"
          description="What customers choose when they order this product."
          action={
            <Link
              href="/admin/options"
              className="text-sm font-medium text-brand-600 hover:text-brand-700"
            >
              Manage library
            </Link>
          }
        />
        <CardBody>
          {available.length === 0 ? (
            <p className="text-sm text-zinc-500">
              Every option in your library is on this product.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {available.map((group) => (
                <Button key={group.id} size="sm" onClick={() => attach(group)}>
                  <Plus />
                  {group.name}
                </Button>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      {state.options.map((option, index) => {
        const group = library.optionGroups.find(
          (candidate) => candidate.id === option.groupId,
        );
        if (!group) return null;
        const optionError = errors[`options.${group.id}`];

        return (
          <Card key={group.id}>
            <CardHeader
              title={group.name}
              description={group.helpText}
              action={
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Move ${group.name} up`}
                    title="Move up"
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                  >
                    <ChevronUp />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Move ${group.name} down`}
                    title="Move down"
                    disabled={index === state.options.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    <ChevronDown />
                  </Button>
                  <Button
                    variant="dangerGhost"
                    size="icon"
                    aria-label={`Remove ${group.name} from this product`}
                    title="Remove from this product"
                    onClick={() =>
                      setOptions((options) =>
                        options.filter((item) => item.groupId !== group.id),
                      )
                    }
                  >
                    <X />
                  </Button>
                </div>
              }
            />
            <CardBody className="p-0">
              {optionError ? (
                <p className="border-b border-red-100 bg-red-50 px-5 py-2 text-sm text-red-700">
                  {optionError}
                </p>
              ) : null}

              <div className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-x-4 px-5 text-sm">
                <div className="col-span-4 grid grid-cols-subgrid border-b border-zinc-100 py-2 text-xs font-medium tracking-wide text-zinc-500 uppercase">
                  <span>Offer</span>
                  <span>Choice</span>
                  <span className="text-center">Default</span>
                  <span className="w-52">Price change</span>
                </div>

                {group.values.map((value) => {
                  const choice = option.choices[value.id];
                  const offered = choice?.offered ?? false;
                  const priceType = choice?.priceType ?? "PERCENT";
                  const error = errors[`options.${group.id}.${value.id}`];
                  return (
                    <div
                      key={value.id}
                      className="col-span-4 grid grid-cols-subgrid items-center border-b border-zinc-100 py-2 last:border-b-0"
                    >
                      <Checkbox
                        checked={offered}
                        onChange={(event) =>
                          changeChoice(group, value.id, {
                            offered: event.target.checked,
                          })
                        }
                        aria-label={`Offer ${value.label}`}
                      />
                      <span
                        className={cn(
                          "truncate",
                          offered ? "text-zinc-900" : "text-zinc-400",
                        )}
                      >
                        {value.label}
                      </span>
                      <span className="flex justify-center">
                        <input
                          type="radio"
                          name={`default-${group.id}`}
                          checked={offered && (choice?.isDefault ?? false)}
                          disabled={!offered}
                          onChange={() =>
                            changeOption(group, (current) => {
                              const choices: OptionState["choices"] = {};
                              for (const [id, item] of Object.entries(
                                current.choices,
                              )) {
                                choices[id] = {
                                  ...item,
                                  isDefault: id === value.id,
                                };
                              }
                              return { ...current, choices };
                            })
                          }
                          aria-label={`Make ${value.label} the default`}
                          className="size-4 accent-brand-600 disabled:opacity-30"
                        />
                      </span>
                      <div className="min-h-9 w-52">
                        {offered ? (
                          <>
                            <div className="flex gap-2">
                              <Select
                                value={priceType}
                                onChange={(event) =>
                                  changeChoice(group, value.id, {
                                    priceType: event.target.value as PriceType,
                                    amount: "",
                                  })
                                }
                                aria-label={`How ${value.label} changes the price`}
                                className="h-9 w-20 px-2 pr-6"
                              >
                                <option value="PERCENT">%</option>
                                <option value="FIXED">{currencySymbol}</option>
                              </Select>
                              <AffixInput
                                value={choice?.amount ?? ""}
                                onChange={(event) =>
                                  changeChoice(group, value.id, {
                                    amount: event.target.value,
                                  })
                                }
                                inputMode="decimal"
                                placeholder="0"
                                prefix={
                                  priceType === "FIXED"
                                    ? currencySymbol
                                    : undefined
                                }
                                suffix={
                                  priceType === "PERCENT" ? "%" : undefined
                                }
                                aria-label={`Price change for ${value.label}`}
                                aria-invalid={Boolean(error)}
                                className="flex-1"
                                inputClassName="h-9"
                              />
                            </div>
                            {error ? (
                              <p className="mt-1 text-xs text-red-600">
                                {error}
                              </p>
                            ) : null}
                          </>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 px-5 py-3">
                <p className="text-xs text-zinc-500">
                  % is of the base price; {currencySymbol} is added once per
                  order. Use a minus for cheaper choices.
                </p>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setAllOffered(group, true)}
                  >
                    Tick all
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setAllOffered(group, false)}
                  >
                    Untick all
                  </Button>
                </div>
              </div>
            </CardBody>
          </Card>
        );
      })}
    </div>
  );
}
