import { Bricolage_Grotesque } from "next/font/google";
import type { ReactNode } from "react";
import { Footer } from "./footer";
import { Header } from "./header";

// The storefront's headline typeface. The admin panel does not load it.
const display = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["opsz"],
});

/** Header, footer and the paper background around every storefront page. */
export function ShopFrame({ children }: { children: ReactNode }) {
  return (
    <div
      className={`${display.variable} shop-root flex min-h-screen flex-col bg-paper text-ink`}
    >
      <a
        href="#main"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-3 focus-visible:left-3 focus-visible:z-50 focus-visible:rounded-full focus-visible:bg-ink focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:text-paper"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
