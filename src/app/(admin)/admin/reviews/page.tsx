import { ReviewManager } from "@/components/admin/review-manager";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const [reviews, properties] = await Promise.all([
    prisma.review.findMany({
      orderBy: { date: "desc" },
      include: { property: { select: { name: true } } },
    }),
    prisma.property.findMany({
      where: { deletedAt: null },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);
  const pending = reviews.filter((r) => !r.published).length;

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl">Reviews</h1>
        <p className="text-sm text-muted">
          {reviews.length} total · {pending} pending
        </p>
      </header>
      <ReviewManager
        properties={properties}
        initial={reviews.map((r) => ({
          id: r.id,
          guestName: r.guestName,
          role: r.role,
          rating: r.rating,
          comment: r.comment,
          date: r.date.toISOString(),
          published: r.published,
          response: r.response,
          propertyName: r.property?.name ?? null,
        }))}
      />
    </div>
  );
}
