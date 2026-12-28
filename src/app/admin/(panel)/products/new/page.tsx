import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductEditor } from "@/components/admin/product-editor/product-editor";
import { EditSkeleton } from "@/components/admin/skeletons";
import { EMPTY_PRODUCT } from "@/lib/product-editor";
import { getEditorLibrary } from "@/server/catalog";

export const metadata: Metadata = { title: "New product" };

const back = { href: "/admin/products", label: "Products" };

export default function NewProductPage() {
  return (
    <Suspense fallback={<EditSkeleton back={back} wide />}>
      <NewProduct />
    </Suspense>
  );
}

async function NewProduct() {
  const library = await getEditorLibrary();

  // A new product starts out offering every turnaround that is switched on,
  // at its default surcharge.
  const product = {
    ...EMPTY_PRODUCT,
    turnarounds: library.turnarounds
      .filter((turnaround) => turnaround.isActive)
      .map((turnaround) => ({
        turnaroundId: turnaround.id,
        surchargeBp: null,
      })),
  };

  return <ProductEditor product={product} library={library} />;
}
