import { getPrisma } from "@/lib/db";
import type { ServiceItem } from "@/types/content";

export async function getServices(): Promise<ServiceItem[]> {
  const rows = await getPrisma().service.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
  });
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    desc: r.desc,
    sortOrder: r.sortOrder,
  }));
}
