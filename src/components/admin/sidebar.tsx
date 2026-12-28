import { LogOut } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { siteConfig } from "@/lib/config";
import { getCurrentAdmin } from "@/lib/dal";
import { logout } from "@/server/actions/auth";
import { BrandMark } from "@/components/brand-mark";
import { NavLinks, NavLinksFallback } from "./nav-links";

async function AccountMenu() {
  const admin = await getCurrentAdmin();
  return (
    <div className="flex items-center gap-2">
      <div className="hidden min-w-0 flex-1 md:block">
        <p className="truncate text-sm font-medium text-zinc-900">
          {admin.name}
        </p>
        <p className="truncate text-xs text-zinc-500">{admin.email}</p>
      </div>
      <form action={logout}>
        <button
          type="submit"
          title="Sign out"
          aria-label="Sign out"
          className="flex size-8 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          <LogOut className="size-4" />
        </button>
      </form>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="flex shrink-0 flex-col gap-3 border-b border-zinc-200 bg-white px-4 py-3 md:sticky md:top-0 md:h-screen md:w-60 md:gap-6 md:border-r md:border-b-0 md:py-5">
      <div className="flex items-center justify-between gap-3">
        <Link href="/admin" className="flex items-center gap-2.5 px-1">
          <BrandMark />
          <span className="text-sm font-semibold tracking-tight text-zinc-900">
            {siteConfig.name}
            <span className="ml-1.5 font-normal text-zinc-400">Admin</span>
          </span>
        </Link>
        <div className="md:hidden">
          <Suspense fallback={null}>
            <AccountMenu />
          </Suspense>
        </div>
      </div>

      {/* The path is not known while the shell is prerendered, so the links
          render without a highlight until it is. */}
      <Suspense fallback={<NavLinksFallback />}>
        <NavLinks />
      </Suspense>

      <div className="mt-auto hidden border-t border-zinc-100 pt-4 md:block">
        <Suspense fallback={<div className="h-9" />}>
          <AccountMenu />
        </Suspense>
      </div>
    </aside>
  );
}
