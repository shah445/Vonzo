"use client";

import { ChevronDown, ChevronUp, Copy } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { ProductStatus } from "@/lib/validation";
import { moveCategory, setCategoryActive } from "@/server/actions/categories";
import { duplicateProduct, setProductStatus } from "@/server/actions/products";

// Small controls that sit in table rows and act straight away.

export function CategoryOrderButtons({
  id,
  isFirst,
  isLast,
}: {
  id: string;
  isFirst: boolean;
  isLast: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const move = (direction: "up" | "down") =>
    startTransition(async () => {
      await moveCategory(id, direction);
    });

  return (
    <div className="flex flex-col">
      <button
        type="button"
        aria-label="Move up"
        title="Move up"
        disabled={isFirst || pending}
        onClick={() => move("up")}
        className="rounded text-zinc-400 hover:text-zinc-900 disabled:opacity-30 disabled:hover:text-zinc-400"
      >
        <ChevronUp className="size-4" />
      </button>
      <button
        type="button"
        aria-label="Move down"
        title="Move down"
        disabled={isLast || pending}
        onClick={() => move("down")}
        className="rounded text-zinc-400 hover:text-zinc-900 disabled:opacity-30 disabled:hover:text-zinc-400"
      >
        <ChevronDown className="size-4" />
      </button>
    </div>
  );
}

export function CategoryActiveSwitch({
  id,
  isActive,
  name,
}: {
  id: string;
  isActive: boolean;
  name: string;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <Switch
      label={`Show ${name} in the shop`}
      checked={isActive}
      disabled={pending}
      onChange={(next) =>
        startTransition(async () => {
          await setCategoryActive(id, next);
        })
      }
    />
  );
}

export function DuplicateProductButton({
  id,
  withLabel = false,
}: {
  id: string;
  /** Show the word "Duplicate" next to the icon. */
  withLabel?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant={withLabel ? "secondary" : "ghost"}
      size={withLabel ? "md" : "icon"}
      aria-label={withLabel ? undefined : "Duplicate"}
      title="Copy the saved version as a new draft"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const result = await duplicateProduct(id);
          if (result.ok) router.push(`/admin/products/${result.data.id}`);
        })
      }
    >
      <Copy />
      {withLabel ? (pending ? "Duplicating…" : "Duplicate") : null}
    </Button>
  );
}

/** Publish or unpublish from the list, with the reason shown if it is refused. */
export function ProductStatusButton({
  id,
  status,
}: {
  id: string;
  status: ProductStatus;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const next: ProductStatus = status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";

  return (
    <span className="relative">
      <Button
        size="sm"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await setProductStatus(id, next);
            setError(result.ok ? null : result.message);
          })
        }
      >
        {status === "PUBLISHED" ? "Unpublish" : "Publish"}
      </Button>
      {error ? (
        <span
          role="alert"
          className="absolute top-full right-0 z-10 mt-1 w-64 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-left text-xs whitespace-normal text-red-800 shadow-sm"
        >
          {error}
        </span>
      ) : null}
    </span>
  );
}
