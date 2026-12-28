import "server-only";
import path from "node:path";

// Images are stored on local disk in ./uploads and served by
// src/app/uploads/[name]/route.ts. To move to S3 or similar later, replace
// the write in src/server/actions/uploads.ts and that route.

export const UPLOAD_DIR = path.join(
  /* turbopackIgnore: true */ process.cwd(),
  "uploads",
);
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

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
