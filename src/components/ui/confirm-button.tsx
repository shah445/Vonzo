"use client";

import { useRef, useState, useTransition, type ReactNode } from "react";
import type { ActionResult } from "@/lib/validation";
import { Button, type ButtonStyleProps } from "./button";

/**
 * A button that asks before it acts. Runs `action` only after the person
 * confirms in a dialog, and shows the action's error there if it fails.
 */
export function ConfirmButton({
  action,
  title,
  description,
  confirmLabel = "Delete",
  onDone,
  children,
  label,
  ...buttonStyle
}: ButtonStyleProps & {
  action: () => Promise<ActionResult<unknown>>;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  onDone?: () => void;
  children: ReactNode;
  /** Accessible name, for icon-only buttons. */
  label?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function open() {
    setError(null);
    dialogRef.current?.showModal();
  }

  function confirm() {
    startTransition(async () => {
      // An action that redirects never hands back a result.
      const result = (await action()) as ActionResult<unknown> | undefined;
      if (!result) return;
      if (result.ok) {
        dialogRef.current?.close();
        onDone?.();
      } else {
        setError(result.message);
      }
    });
  }

  return (
    <>
      <Button {...buttonStyle} onClick={open} aria-label={label} title={label}>
        {children}
      </Button>
      <dialog
        ref={dialogRef}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl bg-white p-0 text-left shadow-2xl"
      >
        <div className="p-6">
          <h2 className="text-lg font-semibold text-zinc-900">{title}</h2>
          <div className="mt-2 text-sm leading-relaxed whitespace-normal text-zinc-600">
            {description}
          </div>
          {error ? (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm whitespace-normal text-red-800"
            >
              {error}
            </p>
          ) : null}
        </div>
        <div className="flex justify-end gap-2 border-t border-zinc-100 bg-zinc-50/60 px-6 py-4">
          <Button onClick={() => dialogRef.current?.close()} disabled={pending}>
            Cancel
          </Button>
          <Button variant="danger" onClick={confirm} disabled={pending}>
            {pending ? "Working…" : confirmLabel}
          </Button>
        </div>
      </dialog>
    </>
  );
}
