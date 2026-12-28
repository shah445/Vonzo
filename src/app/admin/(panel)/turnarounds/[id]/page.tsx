import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TurnaroundForm } from "@/components/admin/turnaround-form";
import { EditSkeleton } from "@/components/admin/skeletons";
import { PageHeader } from "@/components/ui/layout";
import { getTurnaround } from "@/server/catalog";

export const metadata: Metadata = { title: "Edit turnaround" };

type Params = Promise<{ id: string }>;

const back = { href: "/admin/turnarounds", label: "Turnarounds" };

export default function EditTurnaroundPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<EditSkeleton back={back} />}>
      <EditTurnaround params={params} />
    </Suspense>
  );
}

async function EditTurnaround({ params }: { params: Params }) {
  const { id } = await params;
  const turnaround = await getTurnaround(id);
  if (!turnaround) notFound();

  return (
    <>
      <PageHeader title={turnaround.name} back={back} />
      <TurnaroundForm
        turnaround={{
          id: turnaround.id,
          name: turnaround.name,
          description: turnaround.description ?? "",
          minDays: turnaround.minDays,
          maxDays: turnaround.maxDays,
          surchargeBp: turnaround.surchargeBp,
          isActive: turnaround.isActive,
        }}
      />
    </>
  );
}
