import { getPrisma } from "@/lib/db";
import type { FaqItem } from "@/types/content";

export async function getFaqs(page?: "home" | "services" | "both"): Promise<FaqItem[]> {
  const rows = await getPrisma().faq.findMany({
    where: {
      published: true,
      ...(page
        ? {
            OR: [{ page: "both" }, { page }],
          }
        : {}),
    },
    orderBy: { sortOrder: "asc" },
  });

  return rows.map((r) => ({
    id: r.id,
    question: r.question,
    answer: r.answer,
    sortOrder: r.sortOrder,
    page: r.page,
  }));
}
