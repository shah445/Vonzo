import type { Metadata } from "next";
import Link from "next/link";
import { InkBand, Logo } from "@/components/shop/print-marks";
import { Container, Notice, primaryButton } from "@/components/shop/section";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = { title: "Page not found" };

// Any address that matches no route. Next.js ships this file with every page
// of the app, admin included, so it stays light: no shop header, no basket
// code and no extra font. A missing product or category gets the full shop
// frame from (shop)/not-found.tsx instead.
export default function NotFound() {
  return (
    <div className="shop-root flex min-h-screen flex-col bg-paper text-ink">
      <InkBand />
      <header className="border-b border-rule">
        <Container className="flex h-16 items-center">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            <Logo />
            <span className="text-[1.375rem] leading-none font-extrabold tracking-tight">
              {siteConfig.name}
            </span>
          </Link>
        </Container>
      </header>
      <main className="flex-1">
        <Container>
          <Notice
            title="We could not find that page"
            body="The link may be out of date. Everything we print is on the products page."
          >
            <Link href="/products" className={primaryButton}>
              Browse products
            </Link>
          </Notice>
        </Container>
      </main>
      <InkBand />
    </div>
  );
}
