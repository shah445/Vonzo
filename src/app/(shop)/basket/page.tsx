import type { Metadata } from "next";
import { BasketView } from "@/components/shop/basket-view";
import { Breadcrumbs, Container } from "@/components/shop/section";

export const metadata: Metadata = { title: "Basket" };

// The basket is kept in the customer's browser, so this page is a static
// frame around a component that reads it after loading.
export default function BasketPage() {
  return (
    <Container className="py-10 lg:py-14">
      <Breadcrumbs
        items={[{ href: "/", label: "Home" }, { label: "Basket" }]}
      />
      <h1 className="mt-5 font-display text-5xl leading-none font-extrabold tracking-[-0.035em] sm:text-6xl">
        Your basket
      </h1>
      <BasketView />
    </Container>
  );
}
