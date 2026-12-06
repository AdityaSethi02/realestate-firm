import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentProfile, getAuthUser, ensureProfile, AuthError } from "@/lib/auth";
import { getPrisma } from "@/lib/db";

/** Current Prisma profile (incl. role) for the signed-in Supabase user. */
export async function GET() {
  const profile = await getCurrentProfile();
  if (!profile) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    user: {
      id: profile.id,
      email: profile.email,
      name: profile.name,
      phone: profile.phone,
      role: profile.role,
    },
  });
}

const updateSchema = z.object({
  name: z.string().trim().min(1).max(120).nullable().optional(),
  phone: z.string().trim().max(40).nullable().optional(),
});

export async function PATCH(request: Request) {
  try {
    const authUser = await getAuthUser();
    if (!authUser?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid profile", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    await ensureProfile({
      id: authUser.id,
      email: authUser.email,
      name:
        parsed.data.name !== undefined
          ? parsed.data.name
          : ((authUser.user_metadata?.full_name as string | undefined) ??
            (authUser.user_metadata?.name as string | undefined) ??
            null),
      phone:
        parsed.data.phone !== undefined
          ? parsed.data.phone
          : ((authUser.user_metadata?.phone as string | undefined) ?? null),
    });

    const profile = await getPrisma().user.update({
      where: { id: authUser.id },
      data: {
        ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
        ...(parsed.data.phone !== undefined ? { phone: parsed.data.phone } : {}),
      },
    });

    return NextResponse.json({
      user: {
        id: profile.id,
        email: profile.email,
        name: profile.name,
        phone: profile.phone,
        role: profile.role,
      },
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[auth/me PATCH]", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
