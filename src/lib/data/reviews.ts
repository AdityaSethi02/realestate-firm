import { getPrisma } from "@/lib/db";
import type { Review } from "@/types/content";

function mapReview(row: {
  id: string;
  propertyId: string | null;
  guestName: string;
  role: string;
  rating: number;
  comment: string;
  date: Date;
  published: boolean;
  response: string | null;
}): Review {
  return {
    id: row.id,
    propertyId: row.propertyId,
    guestName: row.guestName,
    role: row.role,
    rating: row.rating,
    comment: row.comment,
    date: row.date.toISOString().slice(0, 10),
    published: row.published,
    response: row.response,
  };
}

export async function getPublishedTestimonials(): Promise<Review[]> {
  const rows = await getPrisma().review.findMany({
    where: { published: true },
    orderBy: { date: "desc" },
  });
  return rows.map(mapReview);
}

export async function getReviewsByPropertyId(propertyId: string): Promise<Review[]> {
  const rows = await getPrisma().review.findMany({
    where: { published: true, propertyId },
    orderBy: { date: "desc" },
  });
  return rows.map(mapReview);
}
