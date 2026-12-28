"use client";

import { Check } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

/** Asks the browser to warn before the tab is closed with unsaved changes. */
export function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
}

/**
 * The strip at the bottom of an editor: what state the work is in, and the
 * save button. Stays in view while the page scrolls.
 */
export function SaveBar({
  dirty,
  pending,
  saved,
  saveLabel = "Save",
  children,
}: {
  dirty: boolean;
  pending: boolean;
  /** True right after a successful save, until the next edit. */
  saved: boolean;
  saveLabel?: string;
  /** Extra buttons, shown before Save. */
  children?: ReactNode;
}) {
  return (
    <div className="sticky bottom-0 z-10 -mx-6 mt-8 border-t border-zinc-200 bg-white/90 px-6 py-3 backdrop-blur">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-zinc-500" role="status">
          {pending ? (
            "Saving…"
          ) : dirty ? (
            <span className="inline-flex items-center gap-2 text-amber-700">
              <span className="size-2 rounded-full bg-amber-500" />
              Unsaved changes
            </span>
          ) : saved ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-700">
              <Check className="size-4" />
              Saved
            </span>
          ) : null}
        </p>
        <div className="flex items-center gap-2">
          {children}
          <Button type="submit" variant="primary" disabled={pending}>
            {pending ? "Saving…" : saveLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
