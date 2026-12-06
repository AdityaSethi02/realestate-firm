import Link from "next/link";
import { AreaForm } from "@/components/admin/area-form";

export default function NewAreaPage() {
  return (
    <div className="space-y-4">
      <header>
        <Link href="/admin/areas" className="text-sm text-muted hover:text-foreground">
          ← Areas
        </Link>
        <h1 className="mt-1 text-2xl">Add area</h1>
      </header>
      <AreaForm />
    </div>
  );
}
