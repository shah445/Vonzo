"use client";

import { Check, Circle, ExternalLink, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useEffectEvent,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { buttonStyles } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Field, Select } from "@/components/ui/form";
import {
  Alert,
  Card,
  CardBody,
  CardHeader,
  PageHeader,
} from "@/components/ui/layout";
import {
  BADGE_LABELS,
  STATUS_LABELS,
  type EditorLibrary,
} from "@/lib/product-editor";
import { cn } from "@/lib/utils";
import {
  PRODUCT_BADGES,
  PRODUCT_STATUSES,
  type ProductBadge,
  type ProductInput,
  type ProductStatus,
} from "@/lib/validation";
import { deleteProduct, saveProduct } from "@/server/actions/products";
import { DuplicateProductButton } from "../row-controls";
import { SaveBar, useUnsavedWarning } from "../save-bar";
import { useSave } from "../use-save";
import { ArtworkTab } from "./artwork-tab";
import { DetailsTab } from "./details-tab";
import { OptionsTab } from "./options-tab";
import { PricingTab } from "./pricing-tab";
import {
  TABS,
  readPricing,
  tabOfError,
  toInput,
  toState,
  type EditorState,
  type TabId,
  type Update,
} from "./state";

const STATUS_HINTS: Record<ProductStatus, string> = {
  DRAFT: "Hidden from the shop while you work on it.",
  PUBLISHED: "Visible in the shop.",
  ARCHIVED: "Hidden from the shop and kept for your records.",
};

export function ProductEditor({
  product,
  library,
}: {
  product: ProductInput;
  library: EditorLibrary;
}) {
  const router = useRouter();
  const isNew = product.id === null;

  const [state, setState] = useState<EditorState>(() => toState(product));
  // The last saved version, as text, to tell whether anything has changed.
  const [baseline, setBaseline] = useState(() => JSON.stringify(state));
  const [tab, setTab] = useState<TabId>("details");
  const [saved, setSaved] = useState(false);
  // Set by a save that was stopped by problems on the page. From then on the
  // page is re-checked as it changes, so each problem clears when it is fixed.
  const [attempted, setAttempted] = useState(false);
  const {
    pending,
    failure,
    errors: serverErrors,
    save,
    clearFailure,
  } = useSave(saveProduct);

  const dirty = JSON.stringify(state) !== baseline;
  useUnsavedWarning(dirty);

  const built = toInput(state, product.id, library);
  const errors = {
    ...serverErrors,
    ...(attempted && !built.ok ? built.errors : {}),
  };

  const update: Update = (change) => {
    setSaved(false);
    // Whatever the server objected to may no longer apply.
    clearFailure();
    setState((current) =>
      typeof change === "function"
        ? change(current)
        : { ...current, ...change },
    );
  };

  function handleSave() {
    if (pending) return;
    if (!built.ok) {
      setAttempted(true);
      // Open the tab holding the first problem, unless the current one has one.
      const tabs = Object.keys(built.errors).map(tabOfError);
      if (!tabs.includes(tab)) setTab(tabs[0]);
      return;
    }

    const savedState = state;
    save(built.input, ({ id }) => {
      setAttempted(false);
      if (isNew) {
        // Pages stay mounted when you leave them; clear this one so "New
        // product" is blank the next time it is opened.
        const blank = toState(product);
        setState(blank);
        setBaseline(JSON.stringify(blank));
        setTab("details");
        router.push(`/admin/products/${id}`);
      } else {
        setBaseline(JSON.stringify(savedState));
        setSaved(true);
      }
    });
  }

  // Cmd/Ctrl+S saves.
  const onSaveShortcut = useEffectEvent(handleSave);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        onSaveShortcut();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Enter in a text box should not save a half-finished product.
  function blockEnterSubmit(event: ReactKeyboardEvent<HTMLFormElement>) {
    if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
      event.preventDefault();
    }
  }

  const errorTabs = new Set(Object.keys(errors).map(tabOfError));
  const errorMessages = [...new Set(Object.values(errors))];
  const pricing = readPricing(state, library);

  const checklist: {
    label: string;
    done: boolean;
    required: boolean;
    tab: TabId;
  }[] = [
    {
      label: "Name",
      done: state.name.trim() !== "",
      required: true,
      tab: "details",
    },
    {
      label: "A quantity with a price",
      done: pricing.tiers.length > 0,
      required: true,
      tab: "pricing",
    },
    {
      label: "A turnaround",
      done: pricing.turnarounds.length > 0,
      required: true,
      tab: "pricing",
    },
    {
      label: "In a category",
      done: state.categoryIds.length > 0,
      required: false,
      tab: "details",
    },
    {
      label: "Has options",
      done: pricing.options.length > 0,
      required: false,
      tab: "options",
    },
    {
      label: "Has an image",
      done: state.imageUrl !== null,
      required: false,
      tab: "details",
    },
  ];

  const tabProps = { state, update, errors, library };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        handleSave();
      }}
      onKeyDown={blockEnterSubmit}
      noValidate
    >
      <PageHeader
        title={isNew ? "New product" : product.name}
        back={{ href: "/admin/products", label: "Products" }}
        actions={
          product.id ? (
            <>
              {/* The saved version: unsaved edits are not in the shop yet. */}
              {product.status === "PUBLISHED" ? (
                <Link
                  href={`/products/${product.slug}`}
                  target="_blank"
                  className={buttonStyles()}
                >
                  <ExternalLink />
                  View in shop
                </Link>
              ) : null}
              <DuplicateProductButton id={product.id} withLabel />
              <ConfirmButton
                variant="secondary"
                action={deleteProduct.bind(null, product.id, true)}
                title={`Delete "${product.name}"?`}
                description="The product, its options and its prices will be removed. This cannot be undone."
              >
                <Trash2 />
                Delete
              </ConfirmButton>
            </>
          ) : null
        }
      />

      {failure || errorMessages.length > 0 ? (
        <div className="mb-6">
          <Alert>
            <p className="font-medium">
              {failure?.message ?? "Some fields need attention."}
            </p>
            {errorMessages.length > 0 ? (
              <ul className="mt-1 list-disc pl-5">
                {errorMessages.slice(0, 5).map((message) => (
                  <li key={message}>{message}</li>
                ))}
              </ul>
            ) : null}
          </Alert>
        </div>
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="min-w-0">
          <div
            role="tablist"
            aria-label="Product sections"
            className="mb-6 flex gap-1 overflow-x-auto border-b border-zinc-200"
          >
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`tab-${item.id}`}
                aria-selected={tab === item.id}
                aria-controls="product-tabpanel"
                onClick={() => setTab(item.id)}
                className={cn(
                  "-mb-px flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600",
                  tab === item.id
                    ? "border-brand-600 text-brand-700"
                    : "border-transparent text-zinc-500 hover:text-zinc-900",
                )}
              >
                {item.label}
                {errorTabs.has(item.id) ? (
                  <span
                    className="size-2 rounded-full bg-red-500"
                    aria-label="has problems"
                  />
                ) : null}
              </button>
            ))}
          </div>

          <div
            id="product-tabpanel"
            role="tabpanel"
            aria-labelledby={`tab-${tab}`}
          >
            {tab === "details" ? <DetailsTab {...tabProps} /> : null}
            {tab === "options" ? <OptionsTab {...tabProps} /> : null}
            {tab === "pricing" ? <PricingTab {...tabProps} /> : null}
            {tab === "artwork" ? <ArtworkTab {...tabProps} /> : null}
          </div>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-8">
          <Card>
            <CardBody className="space-y-5">
              <Field label="Status" hint={STATUS_HINTS[state.status]}>
                <Select
                  value={state.status}
                  onChange={(event) =>
                    update({ status: event.target.value as ProductStatus })
                  }
                >
                  {PRODUCT_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {STATUS_LABELS[status]}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field
                label="Badge"
                hint="A small label on the product in the shop."
              >
                <Select
                  value={state.badge ?? ""}
                  onChange={(event) =>
                    update({
                      badge:
                        event.target.value === ""
                          ? null
                          : (event.target.value as ProductBadge),
                    })
                  }
                >
                  <option value="">None</option>
                  {PRODUCT_BADGES.map((badge) => (
                    <option key={badge} value={badge}>
                      {BADGE_LABELS[badge]}
                    </option>
                  ))}
                </Select>
              </Field>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Checklist" />
            <ul className="px-2 py-2">
              {checklist.map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => setTab(item.tab)}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-1.5 text-left text-sm hover:bg-zinc-50"
                  >
                    {item.done ? (
                      <Check className="size-4 shrink-0 text-emerald-600" />
                    ) : (
                      <Circle
                        className={cn(
                          "size-4 shrink-0",
                          item.required ? "text-amber-500" : "text-zinc-300",
                        )}
                      />
                    )}
                    <span
                      className={item.done ? "text-zinc-500" : "text-zinc-900"}
                    >
                      {item.label}
                    </span>
                    {!item.done && item.required ? (
                      <span className="ml-auto text-xs text-amber-700">
                        To publish
                      </span>
                    ) : null}
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        </aside>
      </div>

      <SaveBar
        dirty={dirty}
        pending={pending}
        saved={saved}
        saveLabel={isNew ? "Create product" : "Save changes"}
      />
    </form>
  );
}
