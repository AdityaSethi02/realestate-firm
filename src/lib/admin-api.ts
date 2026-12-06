import { NextResponse } from "next/server";
import type { ZodType } from "zod";
import { AuthError } from "@/lib/auth";

type ParseResult<T> = { ok: true; data: T } | { ok: false; response: NextResponse };

/** Parse and validate a JSON request body against a zod schema. */
export async function parseJson<T>(
  request: Request,
  schema: ZodType<T>,
  label: string,
): Promise<ParseResult<T>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: "Invalid JSON body" }, { status: 400 }),
    };
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: `Invalid ${label}`, details: parsed.error.flatten() },
        { status: 400 },
      ),
    };
  }
  return { ok: true, data: parsed.data };
}

function prismaCode(error: unknown): string | null {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = (error as { code: unknown }).code;
    return typeof code === "string" ? code : null;
  }
  return null;
}

/** Map thrown errors (auth, prisma, unknown) to JSON responses. */
export function handleApiError(error: unknown, label: string): NextResponse {
  if (error instanceof AuthError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  switch (prismaCode(error)) {
    case "P2002":
      return NextResponse.json(
        { error: "A record with the same unique value already exists" },
        { status: 409 },
      );
    case "P2025":
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    case "P2003":
      return NextResponse.json(
        { error: "Record is still referenced by other data" },
        { status: 409 },
      );
    default:
      console.error(`[admin ${label}]`, error);
      return NextResponse.json({ error: `Failed to ${label}` }, { status: 500 });
  }
}
