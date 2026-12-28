import type { Metadata } from "next";
import { CategoryForm } from "@/components/admin/category-form";
import { PageHeader } from "@/components/ui/layout";
import { EMPTY_CATEGORY } from "@/lib/defaults";

export const metadata: Metadata = { title: "New category" };

export default function NewCategoryPage() {
  return (
    <>
      <PageHeader
        title="New category"
        back={{ href: "/admin/categories", label: "Categories" }}
      />
      <CategoryForm category={EMPTY_CATEGORY} />
    </>
  );
}
