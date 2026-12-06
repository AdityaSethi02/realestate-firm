import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { AuthError, requireUser } from "@/lib/auth";

const schema = z.object({
  name: z.string().trim().optional().nullable(),
  locality: z.string().trim().optional().nullable(),
  status: z.string().trim().optional().nullable(),
  beds: z.number().int().min(0).optional().nullable(),
  maxPrice: z.number().int().min(0).optional().nullable(),
  types: z.array(z.string()).default([]),
  emailAlerts: z.boolean().default(true),
});

export async function GET() {
  try {
    const user = await requireUser();
    const searches = await prisma.savedSearch.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ searches });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Failed to load saved searches" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid search", details: parsed.error.flatten() }, { status: 400 });
    }

    const data = parsed.data;
    const search = await prisma.savedSearch.create({
      data: {
        userId: user.id,
        name: data.name || null,
        locality: data.locality || null,
        status: data.status || null,
        beds: data.beds ?? null,
        maxPrice: data.maxPrice ?? null,
        types: data.types,
        emailAlerts: data.emailAlerts,
      },
    });

    return NextResponse.json({ search }, { status: 201 });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Failed to save search" }, { status: 500 });
  }
}
