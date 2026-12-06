import { NextResponse } from "next/server";
import { getPrisma, hasDatabase } from "@/lib/db";

/**
 * Daily Supabase keep-alive: cheap DB query so free projects don't pause from inactivity.
 * Call with Authorization: Bearer $CRON_SECRET
 * Vercel Cron sends GET; POST works for manual tests.
 */
async function handle(request: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!hasDatabase()) {
    return NextResponse.json(
      { ok: false, error: "DATABASE_URL not configured" },
      { status: 503 },
    );
  }

  await getPrisma().$queryRaw`SELECT 1`;

  return NextResponse.json({
    ok: true,
    pingedAt: new Date().toISOString(),
  });
}

export async function GET(request: Request) {
  return handle(request);
}

export async function POST(request: Request) {
  return handle(request);
}
