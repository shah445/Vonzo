import {
  Check,
  Clock,
  FolderTree,
  Package,
  Plus,
  SlidersHorizontal,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { StatusBadge, Thumbnail } from "@/components/admin/product-bits";
import { TableSkeleton } from "@/components/admin/skeletons";
import { buttonStyles } from "@/components/ui/button";
import { Card, CardHeader, PageHeader } from "@/components/ui/layout";
import { cn, formatDate } from "@/lib/utils";
import { getDashboard } from "@/server/catalog";

// The layout's "· Admin" title template only reaches pages in folders below
// it, so this page spells the full title out.
export const metadata: Metadata = { title: { absolute: "Dashboard · Admin" } };

function StatCard({
  href,
  icon,
  label,
  value,
  detail,
}: {
  href: string;
  icon: ReactNode;
  label: string;
  value: number;
  detail?: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-xl border border-zinc-200 bg-white p-5 shadow-xs transition-colors hover:border-brand-200"
    >
      <div className="flex items-center gap-2 text-sm text-zinc-500 group-hover:text-brand-700 [&_svg]:size-4">
        {icon}
        {label}
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-zinc-900 tabular-nums">
        {value}
      </p>
      <p className="mt-1 h-5 text-sm text-zinc-500">{detail}</p>
    </Link>
  );
}

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Your catalog at a glance."
        actions={
          <Link
            href="/admin/products/new"
            className={buttonStyles({ variant: "primary" })}
          >
            <Plus />
            New product
          </Link>
        }
      />

      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </>
  );
}

function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-32 animate-pulse rounded-xl border border-zinc-200 bg-white"
          />
        ))}
      </div>
      <div className="mt-6">
        <TableSkeleton rows={3} />
      </div>
    </div>
  );
}

async function DashboardContent() {
  const data = await getDashboard();

  const steps = [
    {
      done: data.turnaroundCount > 0,
      title: "Set your turnarounds",
      description:
        "The production speeds you offer, and what each adds to the price.",
      href: "/admin/turnarounds",
    },
    {
      done: data.optionGroupCount > 0,
      title: "Build your options",
      description:
        "Sizes, papers, finishes. Define each once, reuse it on every product.",
      href: "/admin/options",
    },
    {
      done: data.categoryCount > 0,
      title: "Create categories",
      description:
        "The sections customers browse, like Business Cards or Posters.",
      href: "/admin/categories",
    },
    {
      done: data.productCount > 0,
      title: "Add products",
      description: "Pick options, enter prices per quantity, and publish.",
      href: "/admin/products/new",
    },
  ];
  const setupComplete = steps.every((step) => step.done);

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          href="/admin/products"
          icon={<Package />}
          label="Products"
          value={data.productCount}
          detail={`${data.publishedCount} published`}
        />
        <StatCard
          href="/admin/categories"
          icon={<FolderTree />}
          label="Categories"
          value={data.categoryCount}
        />
        <StatCard
          href="/admin/options"
          icon={<SlidersHorizontal />}
          label="Options"
          value={data.optionGroupCount}
        />
        <StatCard
          href="/admin/turnarounds"
          icon={<Clock />}
          label="Turnarounds"
          value={data.turnaroundCount}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Recently updated"
            action={
              <Link
                href="/admin/products"
                className="text-sm font-medium text-brand-600 hover:text-brand-700"
              >
                All products
              </Link>
            }
          />
          {data.recentProducts.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-zinc-500">
              No products yet.
            </p>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {data.recentProducts.map((product) => (
                <li key={product.id}>
                  <Link
                    href={`/admin/products/${product.id}`}
                    className="flex items-center gap-3 px-5 py-3 hover:bg-zinc-50"
                  >
                    <Thumbnail src={product.imageUrl} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-zinc-900">
                        {product.name}
                      </span>
                      <span className="block text-xs text-zinc-500">
                        Updated {formatDate(product.updatedAt)}
                      </span>
                    </span>
                    <StatusBadge status={product.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader
            title={
              setupComplete
                ? "How the catalog fits together"
                : "Set up your catalog"
            }
            description="Four building blocks, in the order that is easiest to fill in."
          />
          <ol className="divide-y divide-zinc-100">
            {steps.map((step, index) => (
              <li key={step.href}>
                <Link
                  href={step.href}
                  className="flex items-start gap-3 px-5 py-3 hover:bg-zinc-50"
                >
                  <span
                    className={cn(
                      "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                      step.done
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-zinc-100 text-zinc-600",
                    )}
                  >
                    {step.done ? <Check className="size-3.5" /> : index + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-zinc-900">
                      {step.title}
                    </span>
                    <span className="block text-sm text-zinc-500">
                      {step.description}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </>
  );
}
