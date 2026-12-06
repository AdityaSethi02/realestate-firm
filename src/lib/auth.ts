import { getPrisma, hasDatabase } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";
import type { Role, User } from "@/generated/prisma";

function supabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      !process.env.NEXT_PUBLIC_SUPABASE_URL.includes("YOUR_"),
  );
}

export async function getAuthUser() {
  if (!supabaseConfigured()) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

/** Ensure a Prisma User row exists for the Supabase auth user. */
export async function ensureProfile(input: {
  id: string;
  email: string;
  name?: string | null;
  phone?: string | null;
}): Promise<User> {
  if (!hasDatabase()) {
    throw new Error("Database is not configured");
  }

  const adminEmails = (process.env.ADMIN_EMAIL ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  const role: Role = adminEmails.includes(input.email.toLowerCase())
    ? "ADMIN"
    : "USER";

  return getPrisma().user.upsert({
    where: { id: input.id },
    create: {
      id: input.id,
      email: input.email,
      name: input.name ?? null,
      phone: input.phone ?? null,
      role,
    },
    update: {
      email: input.email,
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.phone !== undefined ? { phone: input.phone } : {}),
      ...(role === "ADMIN" ? { role: "ADMIN" as const } : {}),
    },
  });
}

export async function getCurrentProfile(): Promise<User | null> {
  const authUser = await getAuthUser();
  if (!authUser?.email) return null;
  if (!hasDatabase()) return null;

  return ensureProfile({
    id: authUser.id,
    email: authUser.email,
    name:
      (authUser.user_metadata?.full_name as string | undefined) ??
      (authUser.user_metadata?.name as string | undefined) ??
      null,
    phone: (authUser.user_metadata?.phone as string | undefined) ?? null,
  });
}

export async function requireUser(): Promise<User> {
  const profile = await getCurrentProfile();
  if (!profile) {
    throw new AuthError("Unauthorized", 401);
  }
  return profile;
}

export async function requireAdmin(): Promise<User> {
  const profile = await requireUser();
  if (profile.role !== "ADMIN") {
    throw new AuthError("Forbidden", 403);
  }
  return profile;
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}
