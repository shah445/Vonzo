import "server-only";
import { updateTag } from "next/cache";
import type { z } from "zod";
import { CATALOG_TAG } from "@/lib/config";
import { toFieldErrors, type ActionResult } from "@/lib/validation";

/** Call after any catalog write: re-renders the current page and drops stale copies of the others. */
export function catalogChanged(): void {
  updateTag(CATALOG_TAG);
}

export function invalid(error: z.ZodError): ActionResult<never> {
  return {
    ok: false,
    message: "Some fields need attention.",
    fieldErrors: toFieldErrors(error),
  };
}

export function failure(
  message: string,
  fieldErrors?: Record<string, string>,
): ActionResult<never> {
  return { ok: false, message, fieldErrors };
}

/** True for Prisma's "unique constraint failed" error. */
export function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}
