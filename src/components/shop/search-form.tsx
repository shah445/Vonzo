import { Search } from "lucide-react";
import Form from "next/form";
import { cn } from "@/lib/utils";

/** Searches the catalog: submits to /products?q=… */
export function SearchForm({
  defaultValue,
  className,
}: {
  defaultValue?: string;
  className?: string;
}) {
  return (
    <Form
      action="/products"
      role="search"
      className={cn("relative", className)}
    >
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-faint"
      />
      <input
        type="search"
        name="q"
        defaultValue={defaultValue}
        placeholder="Search products"
        aria-label="Search products"
        className="h-10 w-full rounded-full border border-rule bg-card pr-4 pl-10 text-sm text-ink transition-colors placeholder:text-ink-faint hover:border-ink-faint focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      />
    </Form>
  );
}
