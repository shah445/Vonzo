"use server";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getCurrentAdmin } from "@/lib/dal";
import { MAX_UPLOAD_BYTES, UPLOAD_DIR, detectImageType } from "@/lib/uploads";
import type { ActionResult } from "@/lib/validation";
import { failure } from "./shared";

/** Stores an image and returns the URL to save on a product or category. */
export async function uploadImage(
  formData: FormData,
): Promise<ActionResult<{ url: string }>> {
  await getCurrentAdmin();

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return failure("Choose an image to upload.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return failure("That image is larger than 5 MB. Choose a smaller one.");
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const extension = detectImageType(bytes);
  if (!extension) {
    return failure("Use a PNG, JPG, WebP, AVIF or GIF image.");
  }

  // The stored name is generated here; nothing from the upload reaches the path.
  const fileName = `${crypto.randomUUID()}.${extension}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  // The ignore comment tells Turbopack this is runtime data, not a file to
  // bundle with the server code.
  await writeFile(
    path.join(/* turbopackIgnore: true */ UPLOAD_DIR, fileName),
    bytes,
  );

  return { ok: true, data: { url: `/uploads/${fileName}` } };
}
