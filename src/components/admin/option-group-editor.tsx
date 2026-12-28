"use client";

import { ChevronDown, ChevronUp, ListPlus, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/form";
import { Alert, Card, CardBody, CardHeader } from "@/components/ui/layout";
import type { OptionGroupInput } from "@/lib/validation";
import { saveOptionGroup } from "@/server/actions/options";
import { SaveBar, useUnsavedWarning } from "./save-bar";
import { useSave } from "./use-save";

interface Row {
  /** Stable key for React; not sent to the server. */
  key: string;
  /** Database id, or null for a choice that has not been saved yet. */
  id: string | null;
  label: string;
}

// Keys only need to be unique within the page, so a counter is enough.
let rowCount = 0;
const newRow = (label = ""): Row => ({
  key: `new-${(rowCount += 1)}`,
  id: null,
  label,
});

export function OptionGroupEditor({
  group,
  productCount,
}: {
  group: OptionGroupInput;
  /** How many products use this option; shown as a caution when editing. */
  productCount: number;
}) {
  const router = useRouter();
  const isNew = group.id === null;

  const [name, setName] = useState(group.name);
  const [helpText, setHelpText] = useState(group.helpText);
  const [rows, setRows] = useState<Row[]>(() =>
    group.values.length > 0
      ? group.values.map((value) => ({ ...newRow(value.label), id: value.id }))
      : [newRow()],
  );
  const [focusKey, setFocusKey] = useState<string | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState("");
  const [touched, setTouched] = useState(false);
  const { pending, failure, errors, save, clearFailure } =
    useSave(saveOptionGroup);

  useUnsavedWarning(touched);

  function edit(change: () => void) {
    setTouched(true);
    clearFailure();
    change();
  }

  function insertAfter(index: number) {
    const row = newRow();
    edit(() =>
      setRows((current) => [
        ...current.slice(0, index + 1),
        row,
        ...current.slice(index + 1),
      ]),
    );
    setFocusKey(row.key);
  }

  function move(index: number, offset: -1 | 1) {
    edit(() =>
      setRows((current) => {
        const target = index + offset;
        if (target < 0 || target >= current.length) return current;
        const next = [...current];
        [next[index], next[target]] = [next[target], next[index]];
        return next;
      }),
    );
  }

  function addBulk() {
    const existing = new Set(
      rows.map((row) => row.label.trim().toLowerCase()).filter(Boolean),
    );
    const additions: Row[] = [];
    for (const piece of bulkText.split(/[\n,]/)) {
      const label = piece.trim();
      if (!label || existing.has(label.toLowerCase())) continue;
      existing.add(label.toLowerCase());
      additions.push(newRow(label));
    }
    if (additions.length > 0) {
      edit(() =>
        setRows((current) => [
          ...current.filter((row) => row.label.trim() !== ""),
          ...additions,
        ]),
      );
    }
    setBulkText("");
    setBulkOpen(false);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    // Blank rows are dropped, so the row numbers in any error that comes
    // back line up with what is on screen.
    const filled = rows.filter((row) => row.label.trim() !== "");
    setRows(filled.length > 0 ? filled : [newRow()]);

    save(
      {
        id: group.id,
        name,
        helpText,
        values: filled.map((row) => ({ id: row.id, label: row.label })),
      },
      () => {
        setTouched(false);
        if (isNew) {
          setName("");
          setHelpText("");
          setRows([newRow()]);
        }
        router.push("/admin/options");
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      {failure ? <Alert>{failure.message}</Alert> : null}

      <Card>
        <CardBody className="space-y-5">
          <Field label="Name" error={errors.name}>
            <Input
              value={name}
              onChange={(event) => edit(() => setName(event.target.value))}
              placeholder="Paper"
              aria-invalid={Boolean(errors.name)}
              autoFocus={isNew}
            />
          </Field>
          <Field
            label="Help text"
            optional
            hint="A short explanation shown to customers under the option."
            error={errors.helpText}
          >
            <Input
              value={helpText}
              onChange={(event) => edit(() => setHelpText(event.target.value))}
              placeholder="Weight and finish of the stock"
            />
          </Field>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Choices"
          description="Everything a customer could pick for this option. Each product then ticks the ones it offers."
          action={
            <Button size="sm" onClick={() => setBulkOpen((open) => !open)}>
              <ListPlus />
              Add several
            </Button>
          }
        />
        <CardBody className="space-y-3">
          {!isNew && productCount > 0 ? (
            <Alert tone="amber">
              Used by {productCount} product{productCount === 1 ? "" : "s"}.
              Renaming a choice renames it on all of them.
            </Alert>
          ) : null}

          {errors.values ? (
            <p className="text-sm text-red-600">{errors.values}</p>
          ) : null}

          {bulkOpen ? (
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
              <Textarea
                value={bulkText}
                onChange={(event) => setBulkText(event.target.value)}
                placeholder={
                  "One per line, or separated by commas:\nA6\nA5\nA4"
                }
                aria-label="Choices to add, one per line"
                autoFocus
              />
              <div className="mt-2 flex justify-end gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setBulkOpen(false)}
                >
                  Cancel
                </Button>
                <Button size="sm" variant="primary" onClick={addBulk}>
                  Add to list
                </Button>
              </div>
            </div>
          ) : null}

          <ul className="space-y-2">
            {rows.map((row, index) => {
              const error = errors[`values.${index}.label`];
              return (
                <li key={row.key}>
                  <div className="flex items-center gap-2">
                    <span className="w-5 text-right text-xs text-zinc-400 tabular-nums">
                      {index + 1}
                    </span>
                    <Input
                      value={row.label}
                      onChange={(event) => {
                        const label = event.target.value;
                        edit(() =>
                          setRows((current) =>
                            current.map((item) =>
                              item.key === row.key ? { ...item, label } : item,
                            ),
                          ),
                        );
                      }}
                      onKeyDown={(event) => {
                        // Enter moves on to a new choice instead of saving.
                        if (event.key === "Enter") {
                          event.preventDefault();
                          insertAfter(index);
                        }
                      }}
                      placeholder="e.g. 350gsm Silk"
                      aria-label={`Choice ${index + 1}`}
                      aria-invalid={Boolean(error)}
                      autoFocus={row.key === focusKey}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Move up"
                      title="Move up"
                      disabled={index === 0}
                      onClick={() => move(index, -1)}
                    >
                      <ChevronUp />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Move down"
                      title="Move down"
                      disabled={index === rows.length - 1}
                      onClick={() => move(index, 1)}
                    >
                      <ChevronDown />
                    </Button>
                    <Button
                      variant="dangerGhost"
                      size="icon"
                      aria-label={`Remove ${row.label || `choice ${index + 1}`}`}
                      title="Remove"
                      onClick={() =>
                        edit(() =>
                          setRows((current) =>
                            current.length === 1
                              ? [newRow()]
                              : current.filter((item) => item.key !== row.key),
                          ),
                        )
                      }
                    >
                      <X />
                    </Button>
                  </div>
                  {error ? (
                    <p className="mt-1 ml-7 text-sm text-red-600">{error}</p>
                  ) : null}
                </li>
              );
            })}
          </ul>

          <Button size="sm" onClick={() => insertAfter(rows.length - 1)}>
            <Plus />
            Add choice
          </Button>
          <p className="text-xs text-zinc-500">
            Tip: press Enter in a choice to start the next one.
          </p>
        </CardBody>
      </Card>

      <SaveBar
        dirty={touched}
        pending={pending}
        saved={false}
        saveLabel={isNew ? "Create option" : "Save changes"}
      />
    </form>
  );
}
