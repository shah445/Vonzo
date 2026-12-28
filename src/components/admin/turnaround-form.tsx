"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AffixInput, Field, Input } from "@/components/ui/form";
import { Alert, Card, CardBody } from "@/components/ui/layout";
import { Switch } from "@/components/ui/switch";
import { parsePercent, percentToInput } from "@/lib/money";
import type { TurnaroundInput } from "@/lib/validation";
import { saveTurnaround } from "@/server/actions/turnarounds";
import { SaveBar, useUnsavedWarning } from "./save-bar";
import { parseWholeNumber, useSave } from "./use-save";

// Numbers are kept as typed text while editing and converted on save.
function toFormState(turnaround: TurnaroundInput) {
  return {
    name: turnaround.name,
    description: turnaround.description,
    minDays: String(turnaround.minDays),
    maxDays: String(turnaround.maxDays),
    surcharge: percentToInput(turnaround.surchargeBp),
    isActive: turnaround.isActive,
  };
}

export function TurnaroundForm({
  turnaround,
}: {
  turnaround: TurnaroundInput;
}) {
  const router = useRouter();
  const isNew = turnaround.id === null;
  const initial = toFormState(turnaround);
  const [form, setForm] = useState(initial);
  const { pending, failure, errors, save, fail, clearFailure } =
    useSave(saveTurnaround);

  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  useUnsavedWarning(dirty);

  const set = <Key extends keyof typeof form>(
    key: Key,
    value: (typeof form)[Key],
  ) => {
    // Any edit clears the message from a rejected save.
    clearFailure();
    setForm((current) => ({ ...current, [key]: value }));
  };

  function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const minDays = parseWholeNumber(form.minDays);
    const maxDays = parseWholeNumber(form.maxDays);
    const surchargeBp = parsePercent(form.surcharge || "0");
    const problems: Record<string, string> = {};
    if (minDays === null) problems.minDays = "Enter a whole number";
    if (maxDays === null) problems.maxDays = "Enter a whole number";
    if (surchargeBp === null)
      problems.surchargeBp = "Enter a percentage, e.g. 12.5";
    if (minDays === null || maxDays === null || surchargeBp === null) {
      fail(problems);
      return;
    }

    save(
      {
        id: turnaround.id,
        name: form.name,
        description: form.description,
        minDays,
        maxDays,
        surchargeBp,
        isActive: form.isActive,
      },
      () => {
        if (isNew) setForm(initial);
        router.push("/admin/turnarounds");
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl">
      {failure ? (
        <div className="mb-4">
          <Alert>{failure.message}</Alert>
        </div>
      ) : null}

      <Card>
        <CardBody className="space-y-5">
          <Field label="Name" error={errors.name}>
            <Input
              value={form.name}
              onChange={(event) => set("name", event.target.value)}
              placeholder="Express"
              aria-invalid={Boolean(errors.name)}
              autoFocus={isNew}
            />
          </Field>

          <Field
            label="Description"
            optional
            hint="A short line shown next to the name when customers choose."
            error={errors.description}
          >
            <Input
              value={form.description}
              onChange={(event) => set("description", event.target.value)}
              placeholder="Printed and dispatched the next working day"
            />
          </Field>

          <Field
            label="Working days until dispatch"
            as="div"
            hint="Use the same number twice for a fixed time, or 0 for same day."
            error={errors.minDays ?? errors.maxDays}
          >
            <div className="flex items-center gap-3">
              <Input
                value={form.minDays}
                onChange={(event) => set("minDays", event.target.value)}
                inputMode="numeric"
                aria-label="Fewest working days"
                aria-invalid={Boolean(errors.minDays)}
                className="w-20 text-center"
              />
              <span className="text-sm text-zinc-500">to</span>
              <Input
                value={form.maxDays}
                onChange={(event) => set("maxDays", event.target.value)}
                inputMode="numeric"
                aria-label="Most working days"
                aria-invalid={Boolean(errors.maxDays)}
                className="w-20 text-center"
              />
              <span className="text-sm text-zinc-500">working days</span>
            </div>
          </Field>

          <Field
            label="Price change"
            hint="Added to the product's price when this turnaround is chosen. Use 0 for your standard service; each product can override it."
            error={errors.surchargeBp}
          >
            <AffixInput
              value={form.surcharge}
              onChange={(event) => set("surcharge", event.target.value)}
              inputMode="decimal"
              suffix="%"
              placeholder="0"
              aria-invalid={Boolean(errors.surchargeBp)}
              className="w-32"
            />
          </Field>

          <div className="flex items-center justify-between gap-4 rounded-lg border border-zinc-200 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-zinc-800">Available</p>
              <p className="text-sm text-zinc-500">
                Turn off to stop offering this turnaround on any product.
              </p>
            </div>
            <Switch
              label="Available"
              checked={form.isActive}
              onChange={(isActive) => set("isActive", isActive)}
            />
          </div>
        </CardBody>
      </Card>

      <SaveBar
        dirty={dirty}
        pending={pending}
        saved={false}
        saveLabel={isNew ? "Create turnaround" : "Save changes"}
      />
    </form>
  );
}
