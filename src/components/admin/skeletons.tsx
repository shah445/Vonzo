import { Card, PageHeader } from "@/components/ui/layout";

// Placeholders shown while a page's data loads. Each page renders its
// heading straight away and wraps only the data in <Suspense>, so moving
// between admin pages never waits on the database before showing something.

const bar = "animate-pulse rounded bg-zinc-200";

/** Stands in for a list table. */
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <Card aria-busy="true" aria-label="Loading">
      <div className="h-10 rounded-t-xl border-b border-zinc-200 bg-zinc-50/60" />
      <ul className="divide-y divide-zinc-100">
        {Array.from({ length: rows }, (_, index) => (
          <li key={index} className="flex items-center gap-4 px-5 py-4">
            <span className={`${bar} size-10 rounded-lg`} />
            <span className="flex-1 space-y-2">
              <span className={`${bar} block h-3.5 w-48 max-w-full`} />
              <span className={`${bar} block h-3 w-28 bg-zinc-200/70`} />
            </span>
            <span className={`${bar} hidden h-3.5 w-20 sm:block`} />
          </li>
        ))}
      </ul>
    </Card>
  );
}

/** Stands in for an edit page whose title comes from the record being loaded. */
export function EditSkeleton({
  back,
  wide = false,
}: {
  back: { href: string; label: string };
  /** True for the product editor, which uses the full width. */
  wide?: boolean;
}) {
  return (
    <div aria-busy="true" aria-label="Loading">
      <PageHeader title="Loading…" back={back} />
      <Card className={wide ? undefined : "max-w-2xl"}>
        <div className="space-y-6 p-5">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="space-y-2">
              <span className={`${bar} block h-3.5 w-24`} />
              <span className={`${bar} block h-10 w-full bg-zinc-100`} />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
