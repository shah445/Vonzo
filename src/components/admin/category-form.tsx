"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Field, Input, Textarea } from "@/components/ui/form";
import { ImageField } from "@/components/ui/image-field";
import { Alert, Card, CardBody } from "@/components/ui/layout";
import { Switch } from "@/components/ui/switch";
import { EMPTY_CATEGORY } from "@/lib/defaults";
import { slugify } from "@/lib/utils";
import type { CategoryInput } from "@/lib/validation";
import { saveCategory } from "@/server/actions/categories";
import { SaveBar, useUnsavedWarning } from "./save-bar";
import { useSave } from "./use-save";

export function CategoryForm({ category }: { category: CategoryInput }) {
  const router = useRouter();
  const isNew = category.id === null;
  const [form, setFormState] = useState(category);
  // A new category's slug follows its name until the slug is typed by hand.
  const [slugEdited, setSlugEdited] = useState(!isNew);
  const { pending, failure, errors, save, clearFailure } =
    useSave(saveCategory);

  // Any edit clears the message from a rejected save.
  const setForm: typeof setFormState = (change) => {
    clearFailure();
    setFormState(change);
  };

  const dirty = JSON.stringify(form) !== JSON.stringify(category);
  useUnsavedWarning(dirty);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    save(form, () => {
      // Pages stay mounted when you leave them; clear the form so "New
      // category" is empty the next time it is opened.
      if (isNew) {
        setForm(EMPTY_CATEGORY);
        setSlugEdited(false);
      }
      router.push("/admin/categories");
    });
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
              onChange={(event) => {
                const name = event.target.value;
                setForm((current) => ({
                  ...current,
                  name,
                  slug: slugEdited ? current.slug : slugify(name),
                }));
              }}
              placeholder="Business Cards"
              aria-invalid={Boolean(errors.name)}
              autoFocus={isNew}
            />
          </Field>

          <Field
            label="URL slug"
            hint="The last part of the category's web address."
            error={errors.slug}
          >
            <Input
              value={form.slug}
              onChange={(event) => {
                setSlugEdited(true);
                setForm((current) => ({
                  ...current,
                  slug: event.target.value,
                }));
              }}
              placeholder="business-cards"
              aria-invalid={Boolean(errors.slug)}
              className="font-mono"
            />
          </Field>

          <Field label="Description" optional error={errors.description}>
            <Textarea
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              placeholder="A sentence or two shown at the top of the category page."
            />
          </Field>

          <Field label="Image" optional as="div" error={errors.imageUrl}>
            <ImageField
              value={form.imageUrl}
              onChange={(imageUrl) =>
                setForm((current) => ({ ...current, imageUrl }))
              }
            />
          </Field>

          <div className="flex items-center justify-between gap-4 rounded-lg border border-zinc-200 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-zinc-800">
                Show in the shop
              </p>
              <p className="text-sm text-zinc-500">
                Turn off to hide this category without deleting it.
              </p>
            </div>
            <Switch
              label="Show in the shop"
              checked={form.isActive}
              onChange={(isActive) =>
                setForm((current) => ({ ...current, isActive }))
              }
            />
          </div>
        </CardBody>
      </Card>

      <SaveBar
        dirty={dirty}
        pending={pending}
        saved={false}
        saveLabel={isNew ? "Create category" : "Save changes"}
      />
    </form>
  );
}
