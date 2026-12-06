import { FaqManager } from "@/components/admin/faq-manager";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminFaqsPage() {
  const faqs = await prisma.faq.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl">FAQs</h1>
        <p className="text-sm text-muted">{faqs.length} total</p>
      </header>
      <FaqManager
        initial={faqs.map((f) => ({
          id: f.id,
          question: f.question,
          answer: f.answer,
          sortOrder: f.sortOrder,
          page: f.page,
          published: f.published,
        }))}
      />
    </div>
  );
}
