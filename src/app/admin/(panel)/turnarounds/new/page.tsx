import type { Metadata } from "next";
import { TurnaroundForm } from "@/components/admin/turnaround-form";
import { PageHeader } from "@/components/ui/layout";
import { EMPTY_TURNAROUND } from "@/lib/defaults";

export const metadata: Metadata = { title: "New turnaround" };

export default function NewTurnaroundPage() {
  return (
    <>
      <PageHeader
        title="New turnaround"
        back={{ href: "/admin/turnarounds", label: "Turnarounds" }}
      />
      <TurnaroundForm turnaround={EMPTY_TURNAROUND} />
    </>
  );
}
