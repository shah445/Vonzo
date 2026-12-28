"use client";

import { ArrowRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import type { ShopCategory } from "@/lib/shop";

/** The small-screen menu: a button that opens the categories full-screen. */
export function MobileMenu({
  categories,
  search,
}: {
  categories: ShopCategory[];
  /** The search form, rendered on the server and shown at the top of the menu. */
  search: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    // The page behind should not scroll while the menu covers it.
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);
  const links = [
    { href: "/products", label: "All products", count: null },
    ...categories.map((category) => ({
      href: `/category/${category.slug}`,
      label: category.name,
      count: category.productCount,
    })),
  ];

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        aria-expanded={open}
        className="-ml-2 flex size-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-paper-deep focus-visible:outline-2 focus-visible:outline-ink"
      >
        <Menu className="size-5" />
      </button>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-paper"
        >
          <div className="flex h-17 shrink-0 items-center justify-between border-b border-rule px-4">
            <span className="font-mono text-xs tracking-[0.18em] text-ink-faint uppercase">
              Menu
            </span>
            <button
              type="button"
              onClick={close}
              aria-label="Close menu"
              autoFocus
              className="-mr-2 flex size-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-paper-deep focus-visible:outline-2 focus-visible:outline-ink"
            >
              <X className="size-5" />
            </button>
          </div>

          {/* Submitting the search navigates away, which should close the menu. */}
          <div className="px-4 pt-5" onSubmit={close}>
            {search}
          </div>

          <nav aria-label="Categories" className="px-4 py-3">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={close}
                className="flex items-center justify-between border-b border-rule py-4 font-display text-2xl font-bold tracking-tight text-ink"
              >
                <span>{link.label}</span>
                <span className="flex items-center gap-3 font-mono text-xs font-medium text-ink-faint">
                  {link.count}
                  <ArrowRight className="size-4 text-ink" />
                </span>
              </Link>
            ))}
          </nav>
        </div>
      ) : null}
    </div>
  );
}
