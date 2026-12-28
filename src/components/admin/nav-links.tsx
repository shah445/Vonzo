"use client";

import {
  Clock,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  Package,
  SlidersHorizontal,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const sections = [
  {
    title: null,
    items: [
      {
        href: "/admin",
        label: "Dashboard",
        icon: LayoutDashboard,
        exact: true,
      },
    ],
  },
  {
    title: "Catalog",
    items: [
      { href: "/admin/products", label: "Products", icon: Package },
      { href: "/admin/categories", label: "Categories", icon: FolderTree },
      { href: "/admin/options", label: "Options", icon: SlidersHorizontal },
      { href: "/admin/turnarounds", label: "Turnarounds", icon: Clock },
    ],
  },
] as const;

function NavList({ pathname }: { pathname: string | null }) {
  return (
    <nav className="flex gap-1 overflow-x-auto md:flex-col md:gap-5 md:overflow-visible">
      {sections.map((section) => (
        <div
          key={section.title ?? "main"}
          className="flex gap-1 md:flex-col md:gap-0.5"
        >
          {section.title ? (
            <p className="hidden px-3 pb-1.5 text-xs font-medium tracking-wide text-zinc-400 uppercase md:block">
              {section.title}
            </p>
          ) : null}
          {section.items.map((item) => {
            const active =
              pathname !== null &&
              ("exact" in item
                ? pathname === item.href
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-brand-50 text-brand-700"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900",
                )}
              >
                <item.icon className="size-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </div>
      ))}
      <Link
        href="/"
        target="_blank"
        className="flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
      >
        <ExternalLink className="size-4 shrink-0" />
        View shop
      </Link>
    </nav>
  );
}

/** Sidebar links with the current section highlighted. */
export function NavLinks() {
  return <NavList pathname={usePathname()} />;
}

/** The same links with nothing highlighted, shown while the path is unknown. */
export function NavLinksFallback() {
  return <NavList pathname={null} />;
}
