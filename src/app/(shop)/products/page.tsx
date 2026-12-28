import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductCard } from "@/components/shop/product-card";
import { SearchForm } from "@/components/shop/search-form";
import {
  Breadcrumbs,
  Container,
  GridSkeleton,
  Notice,
  primaryButton,
} from "@/components/shop/section";
import {
  getShopCategories,
  getShopProducts,
  searchProducts,
} from "@/server/shop";

export const metadata: Metadata = { title: "All products" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Container className="py-10 lg:py-14">
      {/* The search text is only known per request, so the list streams in. */}
      <Suspense fallback={<GridSkeleton />}>
        <ProductResults searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}

async function ProductResults({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : (q ?? "")).trim().slice(0, 80);

  const [all, categories] = await Promise.all([
    getShopProducts(),
    getShopCategories(),
  ]);
  const products = searchProducts(all, query);

  return (
    <>
      <Breadcrumbs
        items={[{ href: "/", label: "Home" }, { label: "All products" }]}
      />
      <div className="mt-5 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div>
          <h1 className="font-display text-5xl leading-none font-extrabold tracking-[-0.035em] text-balance sm:text-6xl">
            {query ? <>Results for “{query}”</> : "All products"}
          </h1>
          <p className="mt-3 text-ink-soft">
            {products.length} {products.length === 1 ? "product" : "products"}
            {query ? (
              <>
                {" · "}
                <Link
                  href="/products"
                  className="font-medium text-ink underline underline-offset-4"
                >
                  Clear search
                </Link>
              </>
            ) : null}
          </p>
        </div>
        <SearchForm
          key={query}
          defaultValue={query}
          className="w-full sm:w-72 md:hidden"
        />
      </div>

      {categories.length > 0 ? (
        <ul className="mt-8 flex flex-wrap gap-2">
          {categories.map((category) => (
            <li key={category.slug}>
              <Link
                href={`/category/${category.slug}`}
                className="inline-flex items-center gap-2 rounded-full border border-rule bg-card px-3.5 py-1.5 text-sm font-medium transition-colors hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                {category.name}
                <span className="font-mono text-xs text-ink-faint tabular-nums">
                  {category.productCount}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      {products.length > 0 ? (
        <>
          <h2 className="sr-only">Products</h2>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </>
      ) : (
        <Notice
          title={query ? "Nothing matches that search" : "No products yet"}
          body={
            query
              ? "Try a shorter word, or browse everything we print."
              : "Products will appear here as soon as they are published."
          }
        >
          {query ? (
            <Link href="/products" className={primaryButton}>
              View all products
            </Link>
          ) : null}
        </Notice>
      )}
    </>
  );
}
