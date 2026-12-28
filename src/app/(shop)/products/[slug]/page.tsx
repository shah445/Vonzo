import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Configurator } from "@/components/shop/configurator";
import { ControlStrip, CropMarks } from "@/components/shop/print-marks";
import { ProductArt } from "@/components/shop/product-art";
import { BadgeTag } from "@/components/shop/product-card";
import { Breadcrumbs, Container } from "@/components/shop/section";
import type { ShopProduct } from "@/lib/shop";
import { getShopProduct } from "@/server/shop";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getShopProduct(slug);
  if (!product) return { title: "Product not found" };
  return {
    // An SEO title from the admin panel is used exactly as written.
    title: product.seoTitle ? { absolute: product.seoTitle } : product.name,
    description: product.seoDescription ?? product.summary ?? undefined,
  };
}

export default function ProductPage({ params }: { params: Params }) {
  return (
    <Container className="py-8 lg:py-12">
      <Suspense fallback={<ProductSkeleton />}>
        <ProductContent params={params} />
      </Suspense>
    </Container>
  );
}

function ProductSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse">
      <div className="h-3 w-56 rounded bg-paper-deep" />
      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[5fr_6fr] lg:gap-16">
        <div className="aspect-[4/3] bg-paper-deep lg:aspect-square" />
        <div className="space-y-5">
          <div className="h-16 w-3/4 rounded-lg bg-paper-deep" />
          <div className="h-5 w-2/3 rounded bg-paper-deep" />
          <div className="h-72 rounded-xl bg-paper-deep" />
        </div>
      </div>
    </div>
  );
}

/** Artwork requirements as label and value pairs; empty when none are set. */
function artworkRows(product: ShopProduct): [label: string, value: string][] {
  const rows: [string, string][] = [];
  if (product.bleedMm !== null) {
    rows.push([
      "Bleed",
      product.bleedMm === 0
        ? "None needed"
        : `${product.bleedMm} mm on every edge`,
    ]);
  }
  if (product.safeZoneMm !== null) {
    rows.push(["Safe zone", `${product.safeZoneMm} mm inside the trim`]);
  }
  if (product.minDpi !== null) {
    rows.push(["Resolution", `${product.minDpi} dpi or higher`]);
  }
  if (product.fileFormats) rows.push(["File formats", product.fileFormats]);
  return rows;
}

async function ProductContent({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getShopProduct(slug);
  if (!product) notFound();

  const category = product.categories[0];
  const artwork = artworkRows(product);

  return (
    <>
      <Breadcrumbs
        items={[
          { href: "/", label: "Home" },
          category
            ? { href: `/category/${category.slug}`, label: category.name }
            : { href: "/products", label: "Products" },
          { label: product.name },
        ]}
      />

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
        {/* The picture stays in view while the order form scrolls past it. */}
        <div>
          <figure className="mx-1 mt-4 lg:sticky lg:top-40 lg:mx-4">
            <div className="relative text-ink/45">
              <CropMarks />
              <ProductArt
                name={product.name}
                slug={product.slug}
                categorySlugs={product.categories.map((item) => item.slug)}
                imageUrl={product.imageUrl}
                className="aspect-[4/3] lg:aspect-square"
              />
            </div>
            <figcaption className="mt-7 flex items-center justify-between gap-4 font-mono text-[0.6875rem] tracking-[0.1em] text-ink-faint uppercase">
              <span>
                {product.imageUrl
                  ? product.name
                  : "Illustration · your artwork goes here"}
              </span>
              <ControlStrip />
            </figcaption>
          </figure>
        </div>

        <div>
          <header>
            {product.badge ? <BadgeTag badge={product.badge} /> : null}
            <h1 className="mt-3 font-display text-5xl leading-[0.95] font-extrabold tracking-[-0.035em] text-balance sm:text-6xl">
              {product.name}
            </h1>
            {product.summary ? (
              <p className="mt-4 max-w-xl text-lg text-pretty text-ink-soft">
                {product.summary}
              </p>
            ) : null}
            {product.categories.length > 0 ? (
              <ul className="mt-5 flex flex-wrap gap-2">
                {product.categories.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={`/category/${item.slug}`}
                      className="inline-flex rounded-full border border-rule px-3 py-1 text-xs font-medium text-ink-soft transition-colors hover:border-ink hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </header>

          <div className="mt-10">
            <Configurator product={product} />
          </div>
        </div>
      </div>

      {product.description || artwork.length > 0 || product.artworkNotes ? (
        <div className="mt-16 grid grid-cols-1 gap-x-16 gap-y-12 border-t border-rule pt-12 lg:mt-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          {product.description ? (
            <section>
              <h2 className="font-display text-3xl font-extrabold tracking-tight">
                About this product
              </h2>
              <p className="mt-4 max-w-prose whitespace-pre-line text-ink-soft">
                {product.description}
              </p>
            </section>
          ) : null}

          {artwork.length > 0 || product.artworkNotes ? (
            <section>
              <h2 className="font-display text-3xl font-extrabold tracking-tight">
                Artwork guide
              </h2>
              {artwork.length > 0 ? (
                <dl className="mt-5 border-t border-rule">
                  {artwork.map(([label, value]) => (
                    <div
                      key={label}
                      className="flex items-baseline justify-between gap-6 border-b border-rule py-3"
                    >
                      <dt className="font-mono text-[0.6875rem] tracking-[0.14em] text-ink-faint uppercase">
                        {label}
                      </dt>
                      <dd className="text-right text-sm font-medium">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              {product.artworkNotes ? (
                <p className="mt-4 rounded-lg bg-paper-deep p-4 text-sm whitespace-pre-line text-ink-soft">
                  {product.artworkNotes}
                </p>
              ) : null}
            </section>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
