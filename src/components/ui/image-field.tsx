"use client";

import { ImageIcon, Trash2, Upload } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import {
  MAX_UPLOAD_BYTES,
  UPLOAD_SIZE_LABEL,
  UPLOAD_TOO_LARGE,
} from "@/lib/upload-limits";
import { uploadImage } from "@/server/actions/uploads";
import { Button } from "./button";

const ACCEPT = "image/png,image/jpeg,image/webp,image/avif,image/gif";

/** Picks, uploads and previews one image. `value` is the stored image URL. */
export function ImageField({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (url: string | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleFile(file: File | undefined) {
    if (!file) return;
    if (file.size > MAX_UPLOAD_BYTES) {
      setError(UPLOAD_TOO_LARGE);
      return;
    }
    setError(null);
    const formData = new FormData();
    formData.set("file", file);
    startTransition(async () => {
      const result = await uploadImage(formData);
      if (result.ok) onChange(result.data.url);
      else setError(result.message);
    });
  }

  return (
    <div>
      <div className="flex items-center gap-4">
        <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-400">
          {value ? (
            // Uploaded files are served as-is from /uploads; no optimiser involved.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="size-full object-cover" />
          ) : (
            <ImageIcon className="size-6" />
          )}
        </div>
        <div className="flex flex-col items-start gap-2">
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={() => inputRef.current?.click()}
              disabled={pending}
            >
              <Upload />
              {pending ? "Uploading…" : value ? "Replace" : "Upload image"}
            </Button>
            {value ? (
              <Button
                size="sm"
                variant="dangerGhost"
                onClick={() => onChange(null)}
                disabled={pending}
              >
                <Trash2 />
                Remove
              </Button>
            ) : null}
          </div>
          <p className="text-xs text-zinc-500">
            PNG, JPG, WebP, AVIF or GIF, up to {UPLOAD_SIZE_LABEL}.
          </p>
        </div>
      </div>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      ) : null}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="hidden"
        onChange={(event) => {
          handleFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
    </div>
  );
}
