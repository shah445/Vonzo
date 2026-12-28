import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CategoryForm } from "@/components/admin/category-form";
import { EditSkeleton } from "@/components/admin/skeletons";
import { PageHeader } from "@/components/ui/layout";
import { getCategory } from "@/server/catalog";

export const metadata: Metadata = { title: "Edit category" };

type Params = Promise<{ id: string }>;

const back = { href: "/admin/categories", label: "Categories" };

export default function EditCategoryPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<EditSkeleton back={back} />}>
      <EditCategory params={params} />
    </Suspense>
  );
}

async function EditCategory({ params }: { params: Params }) {
  const { id } = await params;
  const category = await getCategory(id);
  if (!category) notFound();

  return (
    <>
      <PageHeader title={category.name} back={back} />
      <CategoryForm
        category={{
          id: category.id,
          name: category.name,
          slug: category.slug,
          description: category.description ?? "",
          imageUrl: category.imageUrl,
          isActive: category.isActive,
        }}
      />
    </>
  );
}
