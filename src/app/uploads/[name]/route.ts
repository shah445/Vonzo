import { readFile } from "node:fs/promises";
import path from "node:path";
import { UPLOAD_DIR, UPLOAD_NAME_PATTERN, contentTypeFor } from "@/lib/uploads";

// Serves catalog images from ./uploads. Public on purpose: the storefront
// shows these to everyone.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;

  // Only names this app generated are served, which also rules out any
  // attempt to reach outside the uploads folder.
  if (!UPLOAD_NAME_PATTERN.test(name)) {
    return new Response("Not found", { status: 404 });
  }

  let file: Buffer;
  try {
    file = await readFile(
      path.join(/* turbopackIgnore: true */ UPLOAD_DIR, name),
    );
  } catch {
    return new Response("Not found", { status: 404 });
  }

  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": contentTypeFor(name),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
