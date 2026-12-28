"use client";

import Link from "next/link";
import { Checkbox, Field, Input, Textarea } from "@/components/ui/form";
import { ImageField } from "@/components/ui/image-field";
import { Card, CardBody, CardHeader } from "@/components/ui/layout";
import { slugify } from "@/lib/utils";
import type { TabProps } from "./state";

export function DetailsTab({ state, update, errors, library }: TabProps) {
  function toggleCategory(id: string, checked: boolean) {
    update((current) => ({
      ...current,
      categoryIds: checked
        ? [...current.categoryIds, id]
        : current.categoryIds.filter((categoryId) => categoryId !== id),
    }));
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title="Basics" />
        <CardBody className="space-y-5">
          <Field label="Name" error={errors.name}>
            <Input
              value={state.name}
              onChange={(event) => {
                const name = event.target.value;
                update((current) => ({
                  ...current,
                  name,
                  slug: current.slugEdited ? current.slug : slugify(name),
                }));
              }}
              placeholder="Business Cards"
              aria-invalid={Boolean(errors.name)}
            />
          </Field>

          <Field
            label="URL slug"
            hint="The last part of the product's web address."
            error={errors.slug}
          >
            <Input
              value={state.slug}
              onChange={(event) =>
                update({ slug: event.target.value, slugEdited: true })
              }
              placeholder="business-cards"
              aria-invalid={Boolean(errors.slug)}
              className="font-mono"
            />
          </Field>

          <Field
            label="Summary"
            optional
            hint="One line for product cards and search results."
            error={errors.summary}
          >
            <Input
              value={state.summary}
              onChange={(event) => update({ summary: event.target.value })}
              maxLength={200}
              placeholder="Classic 85 × 55 mm cards on heavyweight board."
            />
          </Field>

          <Field label="Description" optional error={errors.description}>
            <Textarea
              value={state.description}
              onChange={(event) => update({ description: event.target.value })}
              rows={6}
              placeholder="What it is, what it is for, and anything a customer should know before ordering."
            />
          </Field>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Categories"
          description="Where customers find this product. It can be in more than one."
        />
        <CardBody>
          {library.categories.length === 0 ? (
            <p className="text-sm text-zinc-500">
              No categories yet.{" "}
              <Link
                href="/admin/categories/new"
                className="font-medium text-brand-600 hover:text-brand-700"
              >
                Create one
              </Link>
              , then come back; your changes here are kept.
            </p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {library.categories.map((category) => (
                <label
                  key={category.id}
                  className="flex cursor-pointer items-center gap-3 rounded-lg border border-zinc-200 px-3 py-2.5 text-sm hover:bg-zinc-50 has-checked:border-brand-200 has-checked:bg-brand-50"
                >
                  <Checkbox
                    checked={state.categoryIds.includes(category.id)}
                    onChange={(event) =>
                      toggleCategory(category.id, event.target.checked)
                    }
                  />
                  <span className="min-w-0 truncate text-zinc-800">
                    {category.name}
                  </span>
                  {category.isActive ? null : (
                    <span className="ml-auto text-xs text-zinc-400">
                      Hidden
                    </span>
                  )}
                </label>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Image"
          description="The main picture of the product."
        />
        <CardBody>
          <ImageField
            value={state.imageUrl}
            onChange={(imageUrl) => update({ imageUrl })}
          />
        </CardBody>
      </Card>
    </div>
  );
}
