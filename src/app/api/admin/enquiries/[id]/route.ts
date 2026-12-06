import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { AuthError, requireAdmin } from "@/lib/auth";

const schema = z
  .object({
    status: z.enum(["NEW", "CONTACTED", "CLOSED"]).optional(),
    adminNotes: z.string().trim().max(5000).nullable().optional(),
  })
  .refine((v) => v.status !== undefined || v.adminNotes !== undefined, {
    message: "Provide status or adminNotes",
  });

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid enquiry update" }, { status: 400 });
    }

    const { status, adminNotes } = parsed.data;
    const enquiry = await prisma.enquiry.update({
      where: { id },
      data: {
        ...(status !== undefined ? { status } : {}),
        ...(adminNotes !== undefined ? { adminNotes: adminNotes || null } : {}),
      },
      include: {
        property: { select: { id: true, name: true, slug: true } },
        user: { select: { id: true, email: true, name: true, phone: true } },
      },
    });

    return NextResponse.json({ enquiry });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Failed to update enquiry" }, { status: 500 });
  }
}
