import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MotifArt } from "@/components/shop/product-art";
import { ProductCard } from "@/components/shop/product-card";
import {
  Breadcrumbs,
  Container,
  GridSkeleton,
} from "@/components/shop/section";
import { motifFor, paletteFor } from "@/lib/shop-art";
import { getShopCategories, getShopProducts } from "@/server/shop";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = (await getShopCategories()).find(
    (item) => item.slug === slug,
  );
  if (!category) return { title: "Category not found" };
  return {
    title: category.name,
    description: category.description ?? undefined,
  };
}

export default function CategoryPage({ params }: { params: Params }) {
  return (
    <Suspense
      fallback={
        <Container className="py-10 lg:py-14">
          <GridSkeleton count={4} />
        </Container>
      }
    >
      <CategoryContent params={params} />
    </Suspense>
  );
}

async function CategoryContent({ params }: { params: Params }) {
  const { slug } = await params;
  const [categories, allProducts] = await Promise.all([
    getShopCategories(),
    getShopProducts(),
  ]);

  // The position in the menu picks the colour, so it matches the home page tile.
  const index = categories.findIndex((item) => item.slug === slug);
  if (index === -1) notFound();
  const category = categories[index];
  const palette = paletteFor(category.slug, index);
  const products = allProducts.filter((product) =>
    product.categories.some((item) => item.slug === slug),
  );
  const others = categories.filter((item) => item.slug !== slug);

  return (
    <>
      <section
        className="relative overflow-hidden border-b border-ink/10"
        style={{ backgroundColor: palette.bg }}
      >
        <Container className="relative grid grid-cols-1 items-center gap-8 py-10 lg:grid-cols-[1.4fr_1fr] lg:py-14">
          <div>
            <Breadcrumbs
              items={[
                { href: "/", label: "Home" },
                { href: "/products", label: "Products" },
                { label: category.name },
              ]}
            />
            <h1 className="mt-6 font-display text-5xl leading-[0.95] font-extrabold tracking-[-0.035em] text-balance sm:text-7xl">
              {category.name}
            </h1>
            <p className="mt-5 max-w-xl text-lg text-pretty text-ink-soft">
              {category.description ??
                `${products.length} ${products.length === 1 ? "product" : "products"}, each with a live price for every quantity and turnaround.`}
            </p>
          </div>
          {category.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={category.imageUrl}
              alt=""
              className="hidden aspect-[4/3] w-full rounded-xl object-cover lg:block"
            />
          ) : (
            <div className="-my-10 hidden aspect-[4/3] lg:block">
              <MotifArt motif={motifFor(category.name)} palette={palette} />
            </div>
          )}
        </Container>
      </section>

      <Container className="py-12 lg:py-16">
        <h2 className="sr-only">Products</h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {others.length > 0 ? (
          <nav
            aria-label="Other categories"
            className="mt-16 border-t border-rule pt-8"
          >
            <h2 className="font-mono text-[0.6875rem] font-medium tracking-[0.18em] text-ink-faint uppercase">
              More to print
            </h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {others.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/category/${item.slug}`}
                    className="inline-flex rounded-full border border-rule bg-card px-3.5 py-1.5 text-sm font-medium transition-colors hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </Container>
    </>
  );
}
