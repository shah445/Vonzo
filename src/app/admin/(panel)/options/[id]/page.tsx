import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OptionGroupEditor } from "@/components/admin/option-group-editor";
import { EditSkeleton } from "@/components/admin/skeletons";
import { PageHeader } from "@/components/ui/layout";
import { getOptionGroup } from "@/server/catalog";

export const metadata: Metadata = { title: "Edit option" };

type Params = Promise<{ id: string }>;

const back = { href: "/admin/options", label: "Options" };

export default function EditOptionPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<EditSkeleton back={back} />}>
      <EditOption params={params} />
    </Suspense>
  );
}

async function EditOption({ params }: { params: Params }) {
  const { id } = await params;
  const group = await getOptionGroup(id);
  if (!group) notFound();

  return (
    <>
      <PageHeader title={group.name} back={back} />
      <OptionGroupEditor
        group={{
          id: group.id,
          name: group.name,
          helpText: group.helpText ?? "",
          values: group.values.map((value) => ({
            id: value.id,
            label: value.label,
          })),
        }}
        productCount={group._count.products}
      />
    </>
  );
}
