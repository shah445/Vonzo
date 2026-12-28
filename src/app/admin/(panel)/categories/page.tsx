import { FolderTree, Pencil, Plus, Trash2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { TableSkeleton } from "@/components/admin/skeletons";
import { Thumbnail } from "@/components/admin/product-bits";
import {
  CategoryActiveSwitch,
  CategoryOrderButtons,
} from "@/components/admin/row-controls";
import { buttonStyles } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import {
  Card,
  EmptyState,
  PageHeader,
  Table,
  Td,
  Th,
} from "@/components/ui/layout";
import { deleteCategory } from "@/server/actions/categories";
import { listCategories } from "@/server/catalog";

export const metadata: Metadata = { title: "Categories" };

export default function CategoriesPage() {
  return (
    <>
      <PageHeader
        title="Categories"
        description="The sections customers browse. They appear in the shop in this order."
        actions={
          <Link
            href="/admin/categories/new"
            className={buttonStyles({ variant: "primary" })}
          >
            <Plus />
            New category
          </Link>
        }
      />

      <Suspense fallback={<TableSkeleton />}>
        <CategoryList />
      </Suspense>
    </>
  );
}

async function CategoryList() {
  const categories = await listCategories();

  return (
    <Card>
      {categories.length === 0 ? (
        <EmptyState
          icon={<FolderTree />}
          title="No categories yet"
          description="Create categories like Business Cards or Posters, then put products in them."
          action={
            <Link
              href="/admin/categories/new"
              className={buttonStyles({ variant: "primary" })}
            >
              <Plus />
              New category
            </Link>
          }
        />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th className="w-10">
                <span className="sr-only">Order</span>
              </Th>
              <Th>Category</Th>
              <Th>Products</Th>
              <Th>In shop</Th>
              <Th className="text-right">
                <span className="sr-only">Actions</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category, index) => (
              <tr key={category.id} className="hover:bg-zinc-50/60">
                <Td>
                  <CategoryOrderButtons
                    id={category.id}
                    isFirst={index === 0}
                    isLast={index === categories.length - 1}
                  />
                </Td>
                <Td>
                  <Link
                    href={`/admin/categories/${category.id}`}
                    className="flex items-center gap-3"
                  >
                    <Thumbnail src={category.imageUrl} />
                    <span className="min-w-0">
                      <span className="block font-medium text-zinc-900">
                        {category.name}
                      </span>
                      <span className="block font-mono text-xs text-zinc-500">
                        /{category.slug}
                      </span>
                    </span>
                  </Link>
                </Td>
                <Td className="text-zinc-600 tabular-nums">
                  {category._count.products}
                </Td>
                <Td>
                  <CategoryActiveSwitch
                    id={category.id}
                    isActive={category.isActive}
                    name={category.name}
                  />
                </Td>
                <Td>
                  <div className="flex justify-end gap-1">
                    <Link
                      href={`/admin/categories/${category.id}`}
                      className={buttonStyles({
                        variant: "ghost",
                        size: "icon",
                      })}
                      aria-label={`Edit ${category.name}`}
                      title="Edit"
                    >
                      <Pencil />
                    </Link>
                    <ConfirmButton
                      variant="dangerGhost"
                      size="icon"
                      label={`Delete ${category.name}`}
                      action={deleteCategory.bind(null, category.id)}
                      title={`Delete "${category.name}"?`}
                      description={
                        category._count.products > 0
                          ? `Its ${category._count.products} product${category._count.products === 1 ? "" : "s"} will not be deleted, but will no longer be in this category.`
                          : "This cannot be undone."
                      }
                    >
                      <Trash2 />
                    </ConfirmButton>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Card>
  );
}
