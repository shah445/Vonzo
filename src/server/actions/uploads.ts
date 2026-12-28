"use server";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getCurrentAdmin } from "@/lib/dal";
import { MAX_UPLOAD_BYTES, UPLOAD_TOO_LARGE } from "@/lib/upload-limits";
import {
  BLOB_FOLDER,
  UPLOAD_DIR,
  contentTypeFor,
  detectImageType,
  hasBlobStore,
} from "@/lib/uploads";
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
    return failure(UPLOAD_TOO_LARGE);
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const extension = detectImageType(bytes);
  if (!extension) {
    return failure("Use a PNG, JPG, WebP, AVIF or GIF image.");
  }

  // The stored name is generated here; nothing from the upload reaches the path.
  const fileName = `${crypto.randomUUID()}.${extension}`;

  if (hasBlobStore()) {
    try {
      // Loaded here so development never needs the library.
      const { put } = await import("@vercel/blob");
      const blob = await put(`${BLOB_FOLDER}/${fileName}`, Buffer.from(bytes), {
        access: "public",
        contentType: contentTypeFor(fileName),
        addRandomSuffix: false,
      });
      return { ok: true, data: { url: blob.url } };
    } catch (error) {
      console.error("Image upload to the Blob store failed", error);
      return failure(
        "The image could not be stored. Check the Blob store is connected to this project and allows public files.",
      );
    }
  }

  if (process.env.VERCEL) {
    return failure(
      "Image storage is not set up. In Vercel, add a Blob store to this project and redeploy.",
    );
  }

  await mkdir(UPLOAD_DIR, { recursive: true });
  // The ignore comment tells Turbopack this is runtime data, not a file to
  // bundle with the server code.
  await writeFile(
    path.join(/* turbopackIgnore: true */ UPLOAD_DIR, fileName),
    bytes,
  );

  return { ok: true, data: { url: `/uploads/${fileName}` } };
}
