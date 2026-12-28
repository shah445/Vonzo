import Link from "next/link";
import { Container, Notice, primaryButton } from "@/components/shop/section";

// Shown inside the shop's header and footer when a product or category
// does not exist (or is no longer published).
export default function ShopNotFound() {
  return (
    <Container>
      <Notice
        title="That page is not in the catalog"
        body="It may have been renamed or taken off sale. Everything we print is on the products page."
      >
        <Link href="/products" className={primaryButton}>
          Browse products
        </Link>
      </Notice>
    </Container>
  );
}
