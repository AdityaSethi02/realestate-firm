import { NextResponse, type NextRequest } from "next/server";
import {
  hasSupabaseAuthCookie,
  updateSession,
} from "@/lib/supabase/middleware";

/** Routes that need session refresh even for guests (cookie bootstrap / auth APIs). */
function needsSession(pathname: string) {
  return (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/account") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/auth/") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/favorites") ||
    pathname.startsWith("/api/saved-searches") ||
    pathname.startsWith("/api/admin") ||
    pathname.startsWith("/api/enquiries")
  );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const supabaseReady =
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    !process.env.NEXT_PUBLIC_SUPABASE_URL.includes("YOUR_");

  if (!supabaseReady) {
    return NextResponse.next();
  }

  const isAdmin = pathname.startsWith("/admin");
  const hasAuth = hasSupabaseAuthCookie(request);

  // Fast path: guests on public marketing pages — no Supabase round-trip.
  if (!hasAuth && !needsSession(pathname)) {
    return NextResponse.next();
  }

  // Guests hitting /admin with no cookies: redirect without getUser.
  if (isAdmin && !hasAuth) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  const { supabaseResponse, user } = await updateSession(request);

  if (isAdmin && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
