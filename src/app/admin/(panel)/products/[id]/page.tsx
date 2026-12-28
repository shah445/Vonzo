import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductEditor } from "@/components/admin/product-editor/product-editor";
import { EditSkeleton } from "@/components/admin/skeletons";
import { getEditorLibrary, getProductForEditor } from "@/server/catalog";

export const metadata: Metadata = { title: "Edit product" };

type Params = Promise<{ id: string }>;

const back = { href: "/admin/products", label: "Products" };

export default function EditProductPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<EditSkeleton back={back} wide />}>
      <EditProduct params={params} />
    </Suspense>
  );
}

async function EditProduct({ params }: { params: Params }) {
  const { id } = await params;
  const [product, library] = await Promise.all([
    getProductForEditor(id),
    getEditorLibrary(),
  ]);
  if (!product) notFound();

  return <ProductEditor product={product} library={library} />;
}
