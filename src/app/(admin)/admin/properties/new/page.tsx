import Link from "next/link";
import { PropertyForm } from "@/components/admin/property-form";

export default function NewPropertyPage() {
  return (
    <div className="space-y-4">
      <header>
        <Link href="/admin/properties" className="text-sm text-muted hover:text-foreground">
          ← Properties
        </Link>
        <h1 className="mt-1 text-2xl">New property</h1>
      </header>
      <PropertyForm />
    </div>
  );
}
