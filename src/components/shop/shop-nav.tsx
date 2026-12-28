"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ShopCategory } from "@/lib/shop";
import { cn } from "@/lib/utils";

interface NavProps {
  categories: ShopCategory[];
}

function NavList({
  categories,
  pathname,
}: NavProps & { pathname: string | null }) {
  const items = [
    { href: "/products", label: "All products" },
    ...categories.map((category) => ({
      href: `/category/${category.slug}`,
      label: category.name,
    })),
  ];
  return (
    <nav
      aria-label="Categories"
      className="-ml-3 flex min-w-0 flex-1 items-center gap-1 overflow-x-auto pr-10 [mask-image:linear-gradient(to_right,black_calc(100%-2.5rem),transparent)] [scrollbar-width:none]"
    >
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative shrink-0 rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
              active
                ? "bg-ink text-paper"
                : "text-ink-soft hover:bg-paper-deep hover:text-ink",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** The category bar with the current page highlighted. */
export function ShopNav({ categories }: NavProps) {
  return <NavList categories={categories} pathname={usePathname()} />;
}

/** The same bar with nothing highlighted, shown while the path is unknown. */
export function ShopNavFallback({ categories }: NavProps) {
  return <NavList categories={categories} pathname={null} />;
}
