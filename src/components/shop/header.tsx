import Link from "next/link";
import { Suspense } from "react";
import { siteConfig } from "@/lib/config";
import { getShopCategories } from "@/server/shop";
import { BasketLink } from "./basket-link";
import { MobileMenu } from "./mobile-menu";
import { InkBand, Logo } from "./print-marks";
import { SearchForm } from "./search-form";
import { ShopNav, ShopNavFallback } from "./shop-nav";

export async function Header() {
  const categories = await getShopCategories();

  return (
    <header className="sticky top-0 z-40">
      {/* The frosted background is its own layer: a backdrop filter on the
          header itself would trap the full-screen mobile menu inside it. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-paper/90 backdrop-blur-md"
      />
      <InkBand />
      <div className="border-b border-rule">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 md:gap-6 lg:px-8">
          <MobileMenu categories={categories} search={<SearchForm />} />

          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 rounded-full whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            <Logo />
            <span className="font-display text-[1.375rem] leading-none font-extrabold tracking-tight">
              {siteConfig.name}
            </span>
          </Link>

          <SearchForm className="mx-auto hidden w-full max-w-md md:block" />

          <div className="ml-auto md:ml-0">
            <BasketLink />
          </div>
        </div>
      </div>

      <div className="hidden border-b border-rule md:block">
        <div className="mx-auto flex h-12 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          {/* The path is not known while the shell is prerendered, so the bar
              renders without a highlight until it is. */}
          <Suspense fallback={<ShopNavFallback categories={categories} />}>
            <ShopNav categories={categories} />
          </Suspense>
          <p className="hidden shrink-0 font-mono text-[0.6875rem] tracking-[0.14em] text-ink-faint uppercase lg:block">
            Prices ex VAT
          </p>
        </div>
      </div>
    </header>
  );
}
