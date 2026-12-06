import { getPrisma } from "@/lib/db";
import type { JournalPost } from "@/types/content";

function mapPost(row: {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string[];
  date: Date;
  readMinutes: number;
  category: string;
  image: string;
  published: boolean;
}): JournalPost {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    body: row.body,
    date: row.date.toISOString().slice(0, 10),
    readMinutes: row.readMinutes,
    category: row.category,
    image: row.image,
    published: row.published,
  };
}

export async function getJournalPosts(): Promise<JournalPost[]> {
  const rows = await getPrisma().journalPost.findMany({
    where: { published: true },
    orderBy: { date: "desc" },
  });
  return rows.map(mapPost);
}

export async function getJournalPostBySlug(slug: string): Promise<JournalPost | null> {
  const row = await getPrisma().journalPost.findFirst({
    where: { slug, published: true },
  });
  return row ? mapPost(row) : null;
}
