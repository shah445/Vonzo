import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { formatMoney } from "@/lib/money";
import { calculatePrice } from "@/lib/pricing";
import {
  chosenChoices,
  defaultSelection,
  formatQuantity,
  type ShopProduct,
} from "@/lib/shop";
import { ART_PALETTES } from "@/lib/shop-art";
import { shopContent } from "@/lib/shop-content";
import { describeDays } from "@/lib/utils";
import {
  ControlStrip,
  CropMarks,
  Eyebrow,
  RegistrationMark,
} from "./print-marks";
import { MotifArt } from "./product-art";
import { Container, primaryButton } from "./section";

export interface HeroFact {
  label: string;
  value: string;
}

/**
 * A real product's real prices, shown as a job ticket on the hero artwork.
 * Returns null when the product cannot be ordered.
 */
function PriceTicket({ product }: { product: ShopProduct }) {
  const selection = defaultSelection(product);
  const chosen = selection ? chosenChoices(product, selection.options) : null;
  const turnaround = product.turnarounds[0];
  if (!selection || !chosen || !turnaround) return null;

  const adjustments = chosen.map(({ choice }) => choice);
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group block rounded-lg bg-card p-4 shadow-[0_26px_44px_-22px_rgb(23_19_15/0.65)] ring-1 ring-ink/10 transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none sm:p-5"
    >
      <p className="flex items-center justify-between font-mono text-[0.625rem] tracking-[0.16em] text-ink-faint uppercase">
        Live price
        <span
          aria-hidden="true"
          className="size-2 rounded-full bg-process-magenta"
        />
      </p>
      <p className="mt-2 font-display text-xl leading-tight font-bold tracking-tight">
        {product.name}
      </p>
      <dl className="mt-3 space-y-1.5 border-t border-dashed border-ink/25 pt-3 font-mono text-sm tabular-nums">
        {product.tiers.slice(0, 3).map((tier) => (
          <div key={tier.quantity} className="flex justify-between gap-4">
            <dt className="text-ink-faint">{formatQuantity(tier.quantity)}</dt>
            <dd className="font-semibold">
              {formatMoney(
                calculatePrice(tier.price, adjustments, turnaround.surchargeBp),
              )}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 flex items-center justify-between gap-2 border-t border-dashed border-ink/25 pt-3 text-xs text-ink-soft">
        {turnaround.name},{" "}
        {describeDays(turnaround.minDays, turnaround.maxDays).toLowerCase()}
        <ArrowRight
          aria-hidden="true"
          className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5"
        />
      </p>
    </Link>
  );
}

/** A press sheet with the three inks overprinting, and work laid on top of it. */
function HeroArt({ product }: { product: ShopProduct | null }) {
  return (
    <div className="relative mx-auto aspect-[10/9] w-full max-w-xl">
      <div className="absolute inset-x-[6%] inset-y-[7%] -rotate-3 bg-card text-ink/45 shadow-[0_44px_70px_-44px_rgb(23_19_15/0.6)]">
        <CropMarks />
        <ControlStrip className="absolute bottom-3 left-4" />
        <RegistrationMark className="absolute top-3 right-4" />
        <span className="absolute top-[9%] left-[9%] size-[50%] rounded-full bg-process-cyan mix-blend-multiply" />
        <span className="absolute top-[14%] left-[36%] size-[50%] rounded-full bg-process-magenta mix-blend-multiply" />
        <span className="absolute top-[38%] left-[21%] size-[50%] rounded-full bg-process-yellow mix-blend-multiply" />
      </div>

      <div
        aria-hidden="true"
        className="absolute -top-[3%] -right-[6%] aspect-[4/3] w-[54%] rotate-6"
      >
        <MotifArt
          motif="sheets"
          palette={ART_PALETTES[5]}
          className="overflow-visible"
        />
      </div>
      <div
        aria-hidden="true"
        className="absolute -bottom-[4%] -left-[9%] aspect-[4/3] w-[60%] -rotate-2"
      >
        <MotifArt
          motif="cards"
          palette={ART_PALETTES[4]}
          className="overflow-visible"
        />
      </div>

      {product ? (
        <div className="absolute right-0 bottom-[3%] w-[46%] min-w-44 rotate-2">
          <PriceTicket product={product} />
        </div>
      ) : null}
    </div>
  );
}

export function Hero({
  facts,
  product,
}: {
  facts: HeroFact[];
  /** The product whose prices appear on the artwork. */
  product: ShopProduct | null;
}) {
  const { hero } = shopContent;
  return (
    <section className="relative overflow-hidden border-b border-rule">
      <div
        aria-hidden="true"
        className="shop-halftone pointer-events-none absolute inset-0"
      />
      <Container className="relative grid grid-cols-1 items-center gap-14 py-14 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:py-24">
        <div>
          <Eyebrow>{hero.eyebrow}</Eyebrow>
          <h1 className="mt-5 font-display text-[clamp(2.75rem,7.2vw,5.75rem)] leading-[0.94] font-extrabold tracking-[-0.04em]">
            {hero.titleLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
            <span className="shop-marker">{hero.titleAccent}</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg text-pretty text-ink-soft">
            {hero.body}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link href="/products" className={`${primaryButton} h-13 px-7`}>
              {hero.primaryAction}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link
              href="#how-it-works"
              className="border-b border-ink pb-0.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              {hero.secondaryAction}
            </Link>
          </div>

          {facts.length > 0 ? (
            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-x-6 border-t border-rule pt-6">
              {facts.map((fact) => (
                <div key={fact.label} className="flex flex-col-reverse gap-1">
                  <dt className="font-mono text-[0.6875rem] tracking-[0.14em] text-ink-faint uppercase">
                    {fact.label}
                  </dt>
                  <dd className="font-display text-xl leading-none font-bold tracking-tight whitespace-nowrap sm:text-3xl">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>

        <HeroArt product={product} />
      </Container>
    </section>
  );
}
