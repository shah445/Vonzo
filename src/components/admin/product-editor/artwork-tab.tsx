"use client";

import { AffixInput, Field, Input, Textarea } from "@/components/ui/form";
import { Card, CardBody, CardHeader } from "@/components/ui/layout";
import type { TabProps } from "./state";

export function ArtworkTab({ state, update, errors }: TabProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader
          title="Artwork requirements"
          description="What customers need to know to supply print-ready files."
        />
        <CardBody className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-3">
            <Field label="Bleed" optional error={errors.bleedMm}>
              <AffixInput
                value={state.bleedMm}
                onChange={(event) => update({ bleedMm: event.target.value })}
                inputMode="numeric"
                suffix="mm"
                placeholder="3"
                aria-invalid={Boolean(errors.bleedMm)}
                inputClassName="pr-11"
              />
            </Field>
            <Field label="Safe zone" optional error={errors.safeZoneMm}>
              <AffixInput
                value={state.safeZoneMm}
                onChange={(event) => update({ safeZoneMm: event.target.value })}
                inputMode="numeric"
                suffix="mm"
                placeholder="3"
                aria-invalid={Boolean(errors.safeZoneMm)}
                inputClassName="pr-11"
              />
            </Field>
            <Field label="Minimum resolution" optional error={errors.minDpi}>
              <AffixInput
                value={state.minDpi}
                onChange={(event) => update({ minDpi: event.target.value })}
                inputMode="numeric"
                suffix="dpi"
                placeholder="300"
                aria-invalid={Boolean(errors.minDpi)}
                inputClassName="pr-11"
              />
            </Field>
          </div>

          <Field
            label="Accepted file types"
            optional
            error={errors.fileFormats}
          >
            <Input
              value={state.fileFormats}
              onChange={(event) => update({ fileFormats: event.target.value })}
              placeholder="PDF, JPG"
            />
          </Field>

          <Field label="Notes" optional error={errors.artworkNotes}>
            <Textarea
              value={state.artworkNotes}
              onChange={(event) => update({ artworkNotes: event.target.value })}
              placeholder="Anything specific to this product, such as areas to keep clear."
            />
          </Field>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Search engines"
          description="How this product appears in Google results. Leave blank to use the name and summary."
        />
        <CardBody className="space-y-5">
          <Field label="Page title" optional error={errors.seoTitle}>
            <Input
              value={state.seoTitle}
              onChange={(event) => update({ seoTitle: event.target.value })}
              maxLength={120}
              placeholder={state.name}
            />
          </Field>
          <Field label="Description" optional error={errors.seoDescription}>
            <Textarea
              value={state.seoDescription}
              onChange={(event) =>
                update({ seoDescription: event.target.value })
              }
              maxLength={300}
              placeholder={state.summary}
            />
          </Field>
        </CardBody>
      </Card>
    </div>
  );
}
