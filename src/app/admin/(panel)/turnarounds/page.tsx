import { Clock, Pencil, Plus, Trash2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { TableSkeleton } from "@/components/admin/skeletons";
import { buttonStyles } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import {
  Badge,
  Card,
  EmptyState,
  PageHeader,
  Table,
  Td,
  Th,
} from "@/components/ui/layout";
import { formatPercent } from "@/lib/money";
import { describeDays } from "@/lib/utils";
import { deleteTurnaround } from "@/server/actions/turnarounds";
import { listTurnarounds } from "@/server/catalog";

export const metadata: Metadata = { title: "Turnarounds" };

export default function TurnaroundsPage() {
  return (
    <>
      <PageHeader
        title="Turnarounds"
        description="The production speeds you offer. Each product chooses which of these it supports."
        actions={
          <Link
            href="/admin/turnarounds/new"
            className={buttonStyles({ variant: "primary" })}
          >
            <Plus />
            New turnaround
          </Link>
        }
      />

      <Suspense fallback={<TableSkeleton />}>
        <TurnaroundList />
      </Suspense>
    </>
  );
}

async function TurnaroundList() {
  const turnarounds = await listTurnarounds();

  return (
    <Card>
      {turnarounds.length === 0 ? (
        <EmptyState
          icon={<Clock />}
          title="No turnarounds yet"
          description="Add your standard service first, then any faster ones with the percentage they add to the price."
          action={
            <Link
              href="/admin/turnarounds/new"
              className={buttonStyles({ variant: "primary" })}
            >
              <Plus />
              New turnaround
            </Link>
          }
        />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Turnaround</Th>
              <Th>Dispatch</Th>
              <Th>Price change</Th>
              <Th>Products</Th>
              <Th className="text-right">
                <span className="sr-only">Actions</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {turnarounds.map((turnaround) => (
              <tr key={turnaround.id} className="hover:bg-zinc-50/60">
                <Td>
                  <Link
                    href={`/admin/turnarounds/${turnaround.id}`}
                    className="block"
                  >
                    <span className="flex items-center gap-2 font-medium text-zinc-900">
                      {turnaround.name}
                      {turnaround.isActive ? null : <Badge>Off</Badge>}
                    </span>
                    {turnaround.description ? (
                      <span className="block text-sm text-zinc-500">
                        {turnaround.description}
                      </span>
                    ) : null}
                  </Link>
                </Td>
                <Td className="text-zinc-600">
                  {describeDays(turnaround.minDays, turnaround.maxDays)}
                </Td>
                <Td className="text-zinc-600 tabular-nums">
                  {turnaround.surchargeBp === 0
                    ? "Standard price"
                    : formatPercent(turnaround.surchargeBp)}
                </Td>
                <Td className="text-zinc-600 tabular-nums">
                  {turnaround._count.products}
                </Td>
                <Td>
                  <div className="flex justify-end gap-1">
                    <Link
                      href={`/admin/turnarounds/${turnaround.id}`}
                      className={buttonStyles({
                        variant: "ghost",
                        size: "icon",
                      })}
                      aria-label={`Edit ${turnaround.name}`}
                      title="Edit"
                    >
                      <Pencil />
                    </Link>
                    <ConfirmButton
                      variant="dangerGhost"
                      size="icon"
                      label={`Delete ${turnaround.name}`}
                      action={deleteTurnaround.bind(null, turnaround.id)}
                      title={`Delete "${turnaround.name}"?`}
                      description={
                        turnaround._count.products > 0
                          ? `${turnaround._count.products} product${turnaround._count.products === 1 ? " offers" : "s offer"} this turnaround and will stop offering it. This cannot be undone.`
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
