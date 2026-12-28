import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ShopFrame } from "@/components/shop/frame";
import { shopContent } from "@/lib/shop-content";

export const metadata: Metadata = {
  description: shopContent.description,
};

// Every customer-facing page lives in this route group. The admin panel has
// its own layout under /admin.
export default function ShopLayout({ children }: { children: ReactNode }) {
  return <ShopFrame>{children}</ShopFrame>;
}
