import Link from "next/link";
import { notFound } from "next/navigation";
import { JournalForm } from "@/components/admin/journal-form";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function EditJournalPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await prisma.journalPost.findUnique({ where: { id } });
  if (!post) notFound();

  return (
    <div className="space-y-4">
      <header>
        <Link href="/admin/journal" className="text-sm text-muted hover:text-foreground">
          ← Journal
        </Link>
        <h1 className="mt-1 text-2xl">Edit post</h1>
        <p className="text-sm text-muted">{post.title}</p>
      </header>
      <JournalForm
        key={post.id + post.updatedAt.toISOString()}
        post={{
          id: post.id,
          slug: post.slug,
          title: post.title,
          excerpt: post.excerpt,
          body: post.body,
          date: post.date.toISOString(),
          readMinutes: post.readMinutes,
          category: post.category,
          image: post.image,
          published: post.published,
        }}
      />
    </div>
  );
}
