import { Hero, type HeroFact } from "@/components/shop/hero";
import { Eyebrow } from "@/components/shop/print-marks";
import { CategoryTile, ProductCard } from "@/components/shop/product-card";
import { Container, SectionHeading } from "@/components/shop/section";
import { formatPercent } from "@/lib/money";
import { shopContent } from "@/lib/shop-content";
import { cn, describeDays } from "@/lib/utils";
import {
  getShopCategories,
  getShopProduct,
  getShopProducts,
  getShopTurnarounds,
} from "@/server/shop";

const STEP_INKS = [
  "bg-process-cyan",
  "bg-process-magenta",
  "bg-process-yellow",
];

// Everything here is read from the cached catalog, so the whole page is
// prerendered and only rebuilt after a change in the admin panel.
export default async function HomePage() {
  const [categories, products, turnarounds] = await Promise.all([
    getShopCategories(),
    getShopProducts(),
    getShopTurnarounds(),
  ]);

  // The first orderable product (badged ones sort first) lends its prices to
  // the hero artwork.
  const lead = products.find((product) => product.from !== null);
  const heroProduct = lead ? await getShopProduct(lead.slug) : null;

  const fastest = turnarounds.reduce<(typeof turnarounds)[number] | null>(
    (best, item) => (!best || item.maxDays < best.maxDays ? item : best),
    null,
  );
  const facts: HeroFact[] =
    products.length > 0
      ? [
          { label: "Products", value: String(products.length) },
          { label: "Speeds", value: String(turnarounds.length) },
          ...(fastest
            ? [
                {
                  label: "Fastest",
                  value: describeDays(fastest.minDays, fastest.maxDays),
                },
              ]
            : []),
        ]
      : [];

  const { steps } = shopContent;

  return (
    <>
      <Hero facts={facts} product={heroProduct} />

      {categories.length > 0 ? (
        <section className="py-20 lg:py-24">
          <Container>
            <SectionHeading
              eyebrow={shopContent.categories.eyebrow}
              title={shopContent.categories.title}
            />
            {/* Two or four categories sit two across so the row is full;
                any other number goes three across. */}
            <div
              className={cn(
                "mt-10 grid grid-cols-1 gap-4",
                categories.length > 1 && "sm:grid-cols-2",
                categories.length !== 2 &&
                  categories.length !== 4 &&
                  "lg:grid-cols-3",
              )}
            >
              {categories.map((category, index) => (
                <CategoryTile
                  key={category.slug}
                  category={category}
                  index={index}
                />
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      {products.length > 0 ? (
        <section className="border-y border-rule bg-card py-20 lg:py-24">
          <Container>
            <SectionHeading
              eyebrow={shopContent.featured.eyebrow}
              title={shopContent.featured.title}
              action={{
                href: "/products",
                label: shopContent.featured.action,
              }}
            />
            <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {products.slice(0, 8).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </Container>
        </section>
      ) : (
        <section className="py-24">
          <Container className="text-center">
            <h2 className="font-display text-3xl font-extrabold tracking-tight">
              The catalog is being set up
            </h2>
            <p className="mt-3 text-ink-soft">
              Products will appear here as soon as they are published.
            </p>
          </Container>
        </section>
      )}

      <section
        id="how-it-works"
        className="scroll-mt-28 bg-ink py-20 text-paper lg:py-28"
      >
        <Container>
          <Eyebrow className="text-paper/60">{steps.eyebrow}</Eyebrow>
          <h2 className="mt-3 font-display text-4xl leading-none font-extrabold tracking-[-0.03em] sm:text-5xl">
            {steps.title}
          </h2>
          <ol className="mt-14 grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-3">
            {steps.items.map((step, index) => (
              <li key={step.title} className="border-t border-paper/25 pt-6">
                <div className="flex items-start justify-between">
                  <span
                    aria-hidden="true"
                    className="shop-outline font-display text-8xl leading-none font-extrabold tracking-tighter text-paper/70"
                  >
                    {index + 1}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`mt-2 size-3.5 rounded-full ${STEP_INKS[index % STEP_INKS.length]}`}
                  />
                </div>
                <h3 className="mt-6 font-display text-2xl font-bold tracking-tight">
                  {step.title}
                </h3>
                <p className="mt-2 max-w-xs text-paper/70">{step.body}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {turnarounds.length > 0 ? (
        <section className="pt-20 lg:pt-24">
          <Container className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <div>
              <Eyebrow>{shopContent.turnarounds.eyebrow}</Eyebrow>
              <h2 className="mt-3 font-display text-4xl leading-none font-extrabold tracking-[-0.03em] text-balance sm:text-5xl">
                {shopContent.turnarounds.title}
              </h2>
              <p className="mt-5 max-w-md text-ink-soft">
                {shopContent.turnarounds.body}
              </p>
            </div>
            <ul className="grid gap-4 sm:grid-cols-3">
              {turnarounds.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col rounded-xl border border-rule bg-card p-5"
                >
                  <p className="font-mono text-[0.6875rem] tracking-[0.14em] text-ink-faint uppercase">
                    {item.surchargeBp > 0
                      ? `${formatPercent(item.surchargeBp)} typical`
                      : "Standard price"}
                  </p>
                  <h3 className="mt-6 font-display text-3xl leading-none font-extrabold tracking-tight">
                    {item.name}
                  </h3>
                  <p className="mt-2 font-medium">
                    {describeDays(item.minDays, item.maxDays)}
                  </p>
                  {item.description ? (
                    <p className="mt-2 text-sm text-ink-soft">
                      {item.description}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}
    </>
  );
}
