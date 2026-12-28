import type { Metadata } from "next";
import { OptionGroupEditor } from "@/components/admin/option-group-editor";
import { PageHeader } from "@/components/ui/layout";
import { EMPTY_OPTION_GROUP } from "@/lib/defaults";

export const metadata: Metadata = { title: "New option" };

export default function NewOptionPage() {
  return (
    <>
      <PageHeader
        title="New option"
        description="Something customers choose, like Size or Paper, and the list of choices for it."
        back={{ href: "/admin/options", label: "Options" }}
      />
      <OptionGroupEditor group={EMPTY_OPTION_GROUP} productCount={0} />
    </>
  );
}
