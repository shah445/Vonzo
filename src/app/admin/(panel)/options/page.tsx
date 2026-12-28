import { Pencil, Plus, SlidersHorizontal, Trash2 } from "lucide-react";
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
import { deleteOptionGroup } from "@/server/actions/options";
import { listOptionGroups } from "@/server/catalog";

export const metadata: Metadata = { title: "Options" };

const CHOICES_SHOWN = 6;

export default function OptionsPage() {
  return (
    <>
      <PageHeader
        title="Options"
        description="Your library of choices, such as sizes, papers and finishes. Define each once here, then attach it to any product."
        actions={
          <Link
            href="/admin/options/new"
            className={buttonStyles({ variant: "primary" })}
          >
            <Plus />
            New option
          </Link>
        }
      />

      <Suspense fallback={<TableSkeleton />}>
        <OptionList />
      </Suspense>
    </>
  );
}

async function OptionList() {
  const groups = await listOptionGroups();

  return (
    <Card>
      {groups.length === 0 ? (
        <EmptyState
          icon={<SlidersHorizontal />}
          title="No options yet"
          description="Start with the ones most products share: Size, Paper, Printed sides, Lamination."
          action={
            <Link
              href="/admin/options/new"
              className={buttonStyles({ variant: "primary" })}
            >
              <Plus />
              New option
            </Link>
          }
        />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th className="w-48">Option</Th>
              <Th>Choices</Th>
              <Th>Products</Th>
              <Th className="text-right">
                <span className="sr-only">Actions</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {groups.map((group) => (
              <tr key={group.id} className="hover:bg-zinc-50/60">
                <Td className="align-top">
                  <Link href={`/admin/options/${group.id}`} className="block">
                    <span className="block font-medium text-zinc-900">
                      {group.name}
                    </span>
                    {group.helpText ? (
                      <span className="block text-sm text-zinc-500">
                        {group.helpText}
                      </span>
                    ) : null}
                  </Link>
                </Td>
                <Td>
                  <div className="flex flex-wrap gap-1.5">
                    {group.values.slice(0, CHOICES_SHOWN).map((value) => (
                      <Badge key={value.id}>{value.label}</Badge>
                    ))}
                    {group.values.length > CHOICES_SHOWN ? (
                      <span className="px-1 text-xs leading-5 text-zinc-500">
                        +{group.values.length - CHOICES_SHOWN} more
                      </span>
                    ) : null}
                  </div>
                </Td>
                <Td className="text-zinc-600 tabular-nums">
                  {group._count.products}
                </Td>
                <Td>
                  <div className="flex justify-end gap-1">
                    <Link
                      href={`/admin/options/${group.id}`}
                      className={buttonStyles({
                        variant: "ghost",
                        size: "icon",
                      })}
                      aria-label={`Edit ${group.name}`}
                      title="Edit"
                    >
                      <Pencil />
                    </Link>
                    <ConfirmButton
                      variant="dangerGhost"
                      size="icon"
                      label={`Delete ${group.name}`}
                      action={deleteOptionGroup.bind(null, group.id)}
                      title={`Delete "${group.name}"?`}
                      description={`The option and its ${group.values.length} choice${group.values.length === 1 ? "" : "s"} will be removed from the library. This cannot be undone.`}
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
