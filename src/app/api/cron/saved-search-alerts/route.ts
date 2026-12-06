import { NextResponse } from "next/server";
import { Resend } from "resend";
import { prisma } from "@/lib/db";
import { listingStatusToDb, propertyTypeToDb } from "@/lib/mappers";
import type { ListingStatus, PropertyType } from "@/types/listing";
import type { Prisma } from "@/generated/prisma";

/**
 * Call with Authorization: Bearer $CRON_SECRET
 * Finds new published listings matching saved searches and emails users.
 * Accepts GET (Vercel Cron) and POST (manual).
 */
async function handle(request: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Also acts as Supabase keep-alive (Hobby allows one daily cron).
  await prisma.$queryRaw`SELECT 1`;

  const searches = await prisma.savedSearch.findMany({
    where: { emailAlerts: true },
    include: { user: { select: { email: true, name: true } } },
  });

  const resendKey = process.env.RESEND_API_KEY;
  const resend = resendKey ? new Resend(resendKey) : null;
  const from =
    process.env.RESEND_FROM_EMAIL || "Tandon Realty <onboarding@resend.dev>";
  const appUrl = process.env.APP_URL || "http://localhost:3000";

  let notified = 0;

  for (const search of searches) {
    const since = search.lastNotifiedAt ?? search.createdAt;
    const where: Prisma.PropertyWhereInput = {
      published: true,
      deletedAt: null,
      createdAt: { gt: since },
    };

    if (search.locality) where.area = { name: search.locality };
    if (search.status) {
      try {
        where.status = listingStatusToDb(search.status as ListingStatus);
      } catch {
        /* ignore bad status */
      }
    }
    if (search.beds && search.beds > 0) where.bedrooms = { gte: search.beds };
    if (search.maxPrice) where.price = { lte: search.maxPrice };
    if (search.types.length) {
      where.type = {
        in: search.types
          .map((t) => {
            try {
              return propertyTypeToDb(t as PropertyType);
            } catch {
              return null;
            }
          })
          .filter(Boolean) as Prisma.EnumPropertyTypeFilter["in"],
      };
    }

    const matches = await prisma.property.findMany({
      where,
      take: 10,
      orderBy: { createdAt: "desc" },
      select: { name: true, slug: true, priceLabel: true, location: true },
    });

    if (!matches.length) continue;

    const lines = matches.map(
      (m) => `• ${m.name} — ${m.priceLabel} (${m.location})\n  ${appUrl}/properties/${m.slug}`,
    );
    const text = `New listings match your saved search${search.name ? ` "${search.name}"` : ""}:\n\n${lines.join("\n")}\n\nManage alerts: ${appUrl}/account/searches`;

    if (resend) {
      await resend.emails.send({
        from,
        to: [search.user.email],
        subject: `${matches.length} new listing${matches.length > 1 ? "s" : ""} for your saved search`,
        text,
      });
    } else {
      console.warn("[saved-search-alerts]", search.user.email, text);
    }

    await prisma.savedSearch.update({
      where: { id: search.id },
      data: { lastNotifiedAt: new Date() },
    });
    notified += 1;
  }

  return NextResponse.json({ ok: true, notified });
}

export async function GET(request: Request) {
  return handle(request);
}

export async function POST(request: Request) {
  return handle(request);
}
