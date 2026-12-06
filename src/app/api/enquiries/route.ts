import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentProfile } from "@/lib/auth";
import { sendEnquiryEmail } from "@/lib/email";
import { clientIp, honeypotTripped, rateLimit, verifyTurnstile } from "@/lib/spam";

const schema = z.object({
  type: z.enum(["CONSULTATION", "SITE_VISIT"]),
  name: z.string().trim().min(1).optional().nullable(),
  phone: z.string().trim().min(7),
  email: z.string().trim().email().optional().nullable().or(z.literal("")),
  interest: z.string().trim().optional().nullable(),
  budget: z.string().trim().optional().nullable(),
  locality: z.string().trim().optional().nullable(),
  message: z.string().trim().optional().nullable(),
  preferredDate: z.string().optional().nullable(),
  propertyId: z.string().optional().nullable(),
  website: z.string().optional().nullable(), // honeypot
  turnstileToken: z.string().optional().nullable(),
});

export async function POST(request: Request) {
  try {
    const ip = clientIp(request);
    const limited = rateLimit(`enquiry:${ip}`, { limit: 6, windowMs: 60_000 });
    if (!limited.ok) {
      return NextResponse.json(
        { error: "Too many requests. Try again shortly." },
        { status: 429, headers: { "Retry-After": String(limited.retryAfterSec) } },
      );
    }

    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid enquiry", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    if (honeypotTripped(parsed.data.website)) {
      return NextResponse.json({ ok: true, id: "ignored" });
    }

    const turnstile = await verifyTurnstile(parsed.data.turnstileToken, ip);
    if (!turnstile.ok) {
      return NextResponse.json({ error: "Spam check failed" }, { status: 400 });
    }

    const data = parsed.data;
    const profile = await getCurrentProfile();

    let propertyName: string | null = null;
    let propertySlug: string | null = null;
    if (data.propertyId) {
      const property = await prisma.property.findFirst({
        where: { id: data.propertyId, deletedAt: null },
        select: { id: true, name: true, slug: true },
      });
      if (!property) {
        return NextResponse.json({ error: "Property not found" }, { status: 404 });
      }
      propertyName = property.name;
      propertySlug = property.slug;
    }

    const preferredDate = data.preferredDate ? new Date(data.preferredDate) : null;

    const enquiry = await prisma.enquiry.create({
      data: {
        type: data.type,
        name: data.name || profile?.name || null,
        phone: data.phone,
        email: data.email || profile?.email || null,
        interest: data.interest || null,
        budget: data.budget || null,
        locality: data.locality || null,
        message: data.message || null,
        preferredDate:
          preferredDate && !Number.isNaN(preferredDate.getTime())
            ? preferredDate
            : null,
        propertyId: data.propertyId || null,
        userId: profile?.id || null,
      },
    });

    await sendEnquiryEmail({
      type: data.type,
      name: enquiry.name,
      phone: enquiry.phone,
      email: enquiry.email,
      interest: enquiry.interest,
      budget: enquiry.budget,
      locality: enquiry.locality,
      message: enquiry.message,
      preferredDate: enquiry.preferredDate?.toISOString().slice(0, 10) ?? null,
      propertyName,
      propertySlug,
    });

    return NextResponse.json({ ok: true, id: enquiry.id });
  } catch (error) {
    console.error("[enquiries]", error);
    return NextResponse.json({ error: "Failed to submit enquiry" }, { status: 500 });
  }
}
