import { Package, Pencil, Plus, Search, Trash2 } from "lucide-react";
import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { StatusBadge, Thumbnail } from "@/components/admin/product-bits";
import { TableSkeleton } from "@/components/admin/skeletons";
import {
  DuplicateProductButton,
  ProductStatusButton,
} from "@/components/admin/row-controls";
import { buttonStyles } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Input, Select } from "@/components/ui/form";
import {
  Badge,
  Card,
  EmptyState,
  PageHeader,
  Table,
  Td,
  Th,
} from "@/components/ui/layout";
import { formatMoney } from "@/lib/money";
import {
  BADGE_LABELS,
  STATUS_LABELS,
  toProductBadge,
  toProductStatus,
} from "@/lib/product-editor";
import { formatDate } from "@/lib/utils";
import { PRODUCT_STATUSES, type ProductStatus } from "@/lib/validation";
import { deleteProduct } from "@/server/actions/products";
import { listCategoryNames, listProducts } from "@/server/catalog";

export const metadata: Metadata = { title: "Products" };

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

const newProductLink = (
  <Link
    href="/admin/products/new"
    className={buttonStyles({ variant: "primary" })}
  >
    <Plus />
    New product
  </Link>
);

export default function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <>
      <PageHeader
        title="Products"
        description="Everything you sell. Open a product to set its options and prices."
        actions={newProductLink}
      />
      <Suspense fallback={<TableSkeleton />}>
        <ProductList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

/** The filters, table and paging, which all depend on the address bar. */
async function ProductList({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const search = first(params.q).trim();
  const statusParam = first(params.status);
  const status = (PRODUCT_STATUSES as readonly string[]).includes(statusParam)
    ? (statusParam as ProductStatus)
    : undefined;
  const categoryId = first(params.category);
  const page = Math.max(1, Number.parseInt(first(params.page), 10) || 1);
  const filtered = Boolean(search || status || categoryId);

  const [{ total, pageCount, products }, categories] = await Promise.all([
    listProducts({
      search: search || undefined,
      status,
      categoryId: categoryId || undefined,
      page,
    }),
    listCategoryNames(),
  ]);

  /** Link to another page of the same filtered list. */
  const pageHref = (target: number) => {
    const query = new URLSearchParams();
    if (search) query.set("q", search);
    if (status) query.set("status", status);
    if (categoryId) query.set("category", categoryId);
    if (target > 1) query.set("page", String(target));
    const text = query.toString();
    return text ? `/admin/products?${text}` : "/admin/products";
  };

  return (
    <>
      <Form
        action="/admin/products"
        className="mb-4 flex flex-wrap items-center gap-2"
      >
        <span className="relative min-w-56 flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400" />
          <Input
            name="q"
            type="search"
            defaultValue={search}
            placeholder="Search by name"
            aria-label="Search products by name"
            className="pl-9"
          />
        </span>
        <Select
          name="status"
          defaultValue={status ?? ""}
          aria-label="Filter by status"
          className="w-auto"
        >
          <option value="">Any status</option>
          {PRODUCT_STATUSES.map((value) => (
            <option key={value} value={value}>
              {STATUS_LABELS[value]}
            </option>
          ))}
        </Select>
        <Select
          name="category"
          defaultValue={categoryId}
          aria-label="Filter by category"
          className="w-auto"
        >
          <option value="">Any category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </Select>
        <button type="submit" className={buttonStyles()}>
          Filter
        </button>
        {filtered ? (
          <Link
            href="/admin/products"
            className={buttonStyles({ variant: "ghost" })}
          >
            Clear
          </Link>
        ) : null}
      </Form>

      <Card>
        {products.length === 0 ? (
          filtered ? (
            <EmptyState
              icon={<Search />}
              title="No products match"
              description="Try a different search or clear the filters."
            />
          ) : (
            <EmptyState
              icon={<Package />}
              title="No products yet"
              description="Add your first product: pick its options, enter a price for each quantity, and publish."
              action={newProductLink}
            />
          )
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Product</Th>
                <Th>Categories</Th>
                <Th>From</Th>
                <Th>Status</Th>
                <Th>Updated</Th>
                <Th className="text-right">
                  <span className="sr-only">Actions</span>
                </Th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const productStatus = toProductStatus(product.status);
                const badge = toProductBadge(product.badge);
                return (
                  <tr key={product.id} className="hover:bg-zinc-50/60">
                    <Td>
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="flex items-center gap-3"
                      >
                        <Thumbnail src={product.imageUrl} />
                        <span className="min-w-0">
                          <span className="flex items-center gap-2 font-medium text-zinc-900">
                            {product.name}
                            {badge ? (
                              <Badge tone="blue">{BADGE_LABELS[badge]}</Badge>
                            ) : null}
                          </span>
                          <span className="block font-mono text-xs text-zinc-500">
                            /{product.slug}
                          </span>
                        </span>
                      </Link>
                    </Td>
                    <Td className="text-zinc-600">
                      {product.categories.length > 0
                        ? product.categories
                            .map((link) => link.category.name)
                            .join(", ")
                        : "—"}
                    </Td>
                    <Td className="text-zinc-600 tabular-nums">
                      {product.priceTiers[0]
                        ? formatMoney(product.priceTiers[0].price)
                        : "—"}
                    </Td>
                    <Td>
                      <StatusBadge status={productStatus} />
                    </Td>
                    <Td className="whitespace-nowrap text-zinc-600">
                      {formatDate(product.updatedAt)}
                    </Td>
                    <Td>
                      <div className="flex items-center justify-end gap-1">
                        <ProductStatusButton
                          id={product.id}
                          status={productStatus}
                        />
                        <Link
                          href={`/admin/products/${product.id}`}
                          className={buttonStyles({
                            variant: "ghost",
                            size: "icon",
                          })}
                          aria-label={`Edit ${product.name}`}
                          title="Edit"
                        >
                          <Pencil />
                        </Link>
                        <DuplicateProductButton id={product.id} />
                        <ConfirmButton
                          variant="dangerGhost"
                          size="icon"
                          label={`Delete ${product.name}`}
                          action={deleteProduct.bind(null, product.id, false)}
                          title={`Delete "${product.name}"?`}
                          description="The product, its options and its prices will be removed. This cannot be undone."
                        >
                          <Trash2 />
                        </ConfirmButton>
                      </div>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </Card>

      {total > 0 ? (
        <div className="mt-4 flex items-center justify-between gap-4 text-sm text-zinc-500">
          <p>
            {total} product{total === 1 ? "" : "s"}
            {pageCount > 1 ? ` · page ${page} of ${pageCount}` : ""}
          </p>
          {pageCount > 1 ? (
            <div className="flex gap-2">
              {page > 1 ? (
                <Link
                  href={pageHref(page - 1)}
                  className={buttonStyles({ size: "sm" })}
                >
                  Previous
                </Link>
              ) : null}
              {page < pageCount ? (
                <Link
                  href={pageHref(page + 1)}
                  className={buttonStyles({ size: "sm" })}
                >
                  Next
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
