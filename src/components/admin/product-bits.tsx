import { ImageIcon } from "lucide-react";
import { Badge } from "@/components/ui/layout";
import { STATUS_LABELS, toProductStatus } from "@/lib/product-editor";
import { cn } from "@/lib/utils";

const statusTones = {
  DRAFT: "amber",
  PUBLISHED: "green",
  ARCHIVED: "neutral",
} as const;

export function StatusBadge({ status }: { status: string }) {
  const known = toProductStatus(status);
  return <Badge tone={statusTones[known]}>{STATUS_LABELS[known]}</Badge>;
}

/** Small square preview of a catalog image, or a placeholder. */
export function Thumbnail({
  src,
  className,
}: {
  src: string | null;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-400",
        className,
      )}
    >
      {src ? (
        // Uploaded files are served as-is from /uploads; no optimiser involved.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="size-full object-cover" />
      ) : (
        <ImageIcon className="size-4" />
      )}
    </span>
  );
}
