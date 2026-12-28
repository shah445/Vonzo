import Link from "next/link";
import { siteConfig } from "@/lib/config";
import { shopContent } from "@/lib/shop-content";
import { getShopCategories } from "@/server/shop";
import { ControlStrip, InkBand, Logo, RegistrationMark } from "./print-marks";

const linkStyle =
  "text-sm text-ink-soft underline-offset-4 transition-colors hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

const headingStyle =
  "font-mono text-[0.6875rem] font-medium tracking-[0.18em] text-ink-faint uppercase";

export async function Footer() {
  const categories = await getShopCategories();

  return (
    <footer className="mt-24 border-t border-rule bg-paper-deep">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 py-14 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr] lg:px-8">
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <Logo className="size-10" />
            <span className="font-display text-3xl leading-none font-extrabold tracking-tight">
              {siteConfig.name}
            </span>
          </Link>
          <p className="mt-4 max-w-xs text-sm text-ink-soft">
            {shopContent.footer.blurb}
          </p>
          <ControlStrip className="mt-6" />
        </div>

        <nav aria-label="Shop">
          <h2 className={headingStyle}>Shop</h2>
          <ul className="mt-4 space-y-2.5">
            <li>
              <Link href="/products" className={linkStyle}>
                All products
              </Link>
            </li>
            {categories.map((category) => (
              <li key={category.slug}>
                <Link href={`/category/${category.slug}`} className={linkStyle}>
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Your order">
          <h2 className={headingStyle}>Your order</h2>
          <ul className="mt-4 space-y-2.5">
            <li>
              <Link href="/basket" className={linkStyle}>
                Basket
              </Link>
            </li>
            <li>
              <Link href="/#how-it-works" className={linkStyle}>
                How it works
              </Link>
            </li>
            <li>
              <Link href="/admin" className={linkStyle}>
                Staff sign in
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-rule">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-ink-faint sm:px-6 lg:px-8">
          <p>
            © {siteConfig.name}. {shopContent.footer.priceNote}
          </p>
          <RegistrationMark />
        </div>
      </div>
      <InkBand className="h-1.5" />
    </footer>
  );
}
