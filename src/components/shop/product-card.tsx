import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { formatMoney } from "@/lib/money";
import { BADGE_LABELS } from "@/lib/product-editor";
import {
  formatQuantity,
  type ShopCategory,
  type ShopProductCard,
} from "@/lib/shop";
import { motifFor, paletteFor } from "@/lib/shop-art";
import { cn } from "@/lib/utils";
import type { ProductBadge } from "@/lib/validation";
import { MotifArt, ProductArt } from "./product-art";

const BADGE_STYLES: Record<ProductBadge, string> = {
  POPULAR: "bg-process-yellow text-ink",
  HOT: "bg-magenta-ink text-white",
  NEW: "bg-process-cyan text-ink",
};

export function BadgeTag({
  badge,
  className,
}: {
  badge: ProductBadge;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 font-mono text-[0.625rem] leading-none font-semibold tracking-[0.14em] uppercase",
        BADGE_STYLES[badge],
        className,
      )}
    >
      {BADGE_LABELS[badge]}
    </span>
  );
}

/** "100 from £14.00", or a note when the product cannot be ordered. */
export function FromPriceLabel({
  from,
  size = "md",
}: {
  from: ShopProductCard["from"];
  size?: "md" | "lg";
}) {
  if (!from) {
    return <p className="text-sm text-ink-faint">Currently unavailable</p>;
  }
  return (
    <p>
      <span className="block font-mono text-[0.6875rem] tracking-[0.14em] text-ink-faint uppercase">
        {formatQuantity(from.quantity)} from
      </span>
      <span
        className={cn(
          "font-display font-bold tracking-tight tabular-nums",
          size === "lg" ? "text-4xl" : "text-xl sm:text-2xl",
        )}
      >
        {formatMoney(from.price)}
      </span>
    </p>
  );
}

const lift =
  "transition duration-200 hover:-translate-y-1 hover:shadow-[0_20px_32px_-20px_rgb(23_19_15/0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none motion-reduce:hover:translate-y-0";

export function ProductCard({ product }: { product: ShopProductCard }) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-xl border border-rule bg-card hover:border-ink",
        lift,
      )}
    >
      <div className="relative">
        <ProductArt
          name={product.name}
          slug={product.slug}
          categorySlugs={product.categories.map((category) => category.slug)}
          imageUrl={product.imageUrl}
          className="aspect-[4/3] *:transition-transform *:duration-500 group-hover:*:scale-105 motion-reduce:*:transition-none"
        />
        {product.badge ? (
          <BadgeTag
            badge={product.badge}
            className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3"
          />
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-3.5 sm:p-5">
        <h3 className="font-display text-base leading-tight font-bold tracking-tight sm:text-xl">
          {product.name}
        </h3>
        {product.summary ? (
          <p className="mt-1.5 hidden text-sm text-ink-soft sm:block">
            <span className="line-clamp-2">{product.summary}</span>
          </p>
        ) : null}
        <div className="mt-auto flex items-end justify-between gap-3 pt-3 sm:pt-5">
          <FromPriceLabel from={product.from} />
          <span
            aria-hidden="true"
            className="hidden size-9 shrink-0 items-center justify-center rounded-full border border-ink transition-colors group-hover:bg-ink group-hover:text-paper sm:flex"
          >
            <ArrowUpRight className="size-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}

/** A coloured tile linking to a category. `index` picks its colour. */
export function CategoryTile({
  category,
  index,
}: {
  category: ShopCategory;
  index: number;
}) {
  const palette = paletteFor(category.slug, index);
  return (
    <Link
      href={`/category/${category.slug}`}
      className={cn(
        "group relative flex min-h-44 flex-col justify-between overflow-hidden rounded-xl p-5 sm:min-h-60 sm:p-6",
        lift,
      )}
      style={{ backgroundColor: palette.bg }}
    >
      {category.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={category.imageUrl}
          alt=""
          loading="lazy"
          className="absolute inset-y-0 right-0 h-full w-1/2 object-cover"
        />
      ) : (
        <div className="pointer-events-none absolute -right-8 -bottom-5 aspect-[4/3] w-[58%] max-w-72 transition-transform sm:-right-10 sm:-bottom-6 sm:w-[68%] duration-500 group-hover:-rotate-3 group-hover:scale-105 motion-reduce:transition-none">
          <MotifArt motif={motifFor(category.name)} palette={palette} />
        </div>
      )}

      <div className="relative max-w-[58%]">
        <p
          className="font-mono text-[0.6875rem] font-medium tracking-[0.14em] uppercase"
          style={{ color: palette.deep }}
        >
          {category.productCount}{" "}
          {category.productCount === 1 ? "product" : "products"}
        </p>
        <h3 className="mt-2 font-display text-[1.65rem] leading-[1.05] font-bold tracking-tight">
          {category.name}
        </h3>
      </div>

      <span
        aria-hidden="true"
        className="relative flex size-10 items-center justify-center rounded-full bg-ink text-paper transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
      >
        <ArrowRight className="size-4" />
      </span>
    </Link>
  );
}
