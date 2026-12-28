"use client";

import { useState, useTransition } from "react";
import type { ActionResult } from "@/lib/validation";

export interface SaveFailure {
  message: string;
  /** Field key -> message. Keys match the form's own field names. */
  fieldErrors: Record<string, string>;
}

/**
 * Runs a save action and holds what came back: whether it is in flight, and
 * the failure to show if it was rejected. Forms also use `fail` to report
 * problems they catch before sending anything.
 */
export function useSave<Input, Data>(
  action: (input: Input) => Promise<ActionResult<Data>>,
) {
  const [pending, startTransition] = useTransition();
  const [failure, setFailure] = useState<SaveFailure | null>(null);

  function save(input: Input, onSuccess: (data: Data) => void) {
    startTransition(async () => {
      const result = await action(input);
      if (result.ok) {
        setFailure(null);
        onSuccess(result.data);
      } else {
        setFailure({
          message: result.message,
          fieldErrors: result.fieldErrors ?? {},
        });
      }
    });
  }

  function fail(fieldErrors: Record<string, string>) {
    setFailure({ message: "Some fields need attention.", fieldErrors });
  }

  return {
    pending,
    failure,
    errors: failure?.fieldErrors ?? {},
    save,
    fail,
    clearFailure: () => setFailure(null),
  };
}

/** "12" -> 12. Null unless the text is a whole number of zero or more. */
export function parseWholeNumber(text: string): number | null {
  const trimmed = text.trim();
  return /^\d+$/.test(trimmed) ? Number(trimmed) : null;
}
