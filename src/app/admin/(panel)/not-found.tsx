import { SearchX } from "lucide-react";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { Card, EmptyState } from "@/components/ui/layout";

// Shown inside the admin frame when a record does not exist, e.g. an edit
// link to a product that has since been deleted.
export default function AdminNotFound() {
  return (
    <Card>
      <EmptyState
        icon={<SearchX />}
        title="Not found"
        description="This record does not exist. It may have been deleted."
        action={
          <Link
            href="/admin"
            className={buttonStyles({ variant: "secondary" })}
          >
            Back to dashboard
          </Link>
        }
      />
    </Card>
  );
}
