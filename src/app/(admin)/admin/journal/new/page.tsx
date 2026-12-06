import Link from "next/link";
import { JournalForm } from "@/components/admin/journal-form";

export default function NewJournalPostPage() {
  return (
    <div className="space-y-4">
      <header>
        <Link href="/admin/journal" className="text-sm text-muted hover:text-foreground">
          ← Journal
        </Link>
        <h1 className="mt-1 text-2xl">Add post</h1>
      </header>
      <JournalForm />
    </div>
  );
}
