import "server-only";
import path from "node:path";

// Where images are kept depends on where the app runs:
//
//   On this machine  ./uploads on disk, served by src/app/uploads/[name]/route.ts.
//   On Vercel        A Vercel Blob store, which serves the files itself.
//                    Vercel has no disk that lasts between requests.
//
// The choice is made in src/server/actions/uploads.ts.

export const UPLOAD_DIR = path.join(
  /* turbopackIgnore: true */ process.cwd(),
  "uploads",
);

/** Folder inside the Blob store. Also part of UPLOAD_URL_PATTERN in validation.ts. */
export const BLOB_FOLDER = "catalog";

/** True when a Vercel Blob store is connected to this deployment. */
export function hasBlobStore(): boolean {
  return Boolean(
    process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID,
  );
}

/** Names this app generates: a UUID plus a known image extension. */
export const UPLOAD_NAME_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp|avif|gif)$/;

const CONTENT_TYPES = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
  avif: "image/avif",
  gif: "image/gif",
} as const;

export type ImageExtension = keyof typeof CONTENT_TYPES;

export function contentTypeFor(fileName: string): string {
  const extension = fileName.slice(fileName.lastIndexOf(".") + 1);
  return extension in CONTENT_TYPES
    ? CONTENT_TYPES[extension as ImageExtension]
    : "application/octet-stream";
}

function startsWith(bytes: Uint8Array, signature: number[], offset = 0) {
  return signature.every((byte, index) => bytes[offset + index] === byte);
}

function ascii(text: string): number[] {
  return [...text].map((character) => character.charCodeAt(0));
}

/**
 * Identifies an image by its leading bytes, not by the name or type the
 * browser claims. Returns null for anything that is not an accepted image.
 */
export function detectImageType(bytes: Uint8Array): ImageExtension | null {
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return "png";
  }
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return "jpg";
  if (
    startsWith(bytes, ascii("GIF87a")) ||
    startsWith(bytes, ascii("GIF89a"))
  ) {
    return "gif";
  }
  if (startsWith(bytes, ascii("RIFF")) && startsWith(bytes, ascii("WEBP"), 8)) {
    return "webp";
  }
  if (
    startsWith(bytes, ascii("ftyp"), 4) &&
    (startsWith(bytes, ascii("avif"), 8) || startsWith(bytes, ascii("avis"), 8))
  ) {
    return "avif";
  }
  return null;
}
