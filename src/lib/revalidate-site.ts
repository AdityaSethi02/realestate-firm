import { revalidatePath, revalidateTag } from "next/cache";
import { SITE_SETTINGS_TAG } from "@/lib/data/settings";

const PUBLIC_PATHS = [
  "/",
  "/properties",
  "/areas",
  "/journal",
  "/services",
  "/testimonials",
  "/contact",
  "/about",
  "/favorites",
  "/privacy",
  "/terms",
  "/sitemap.xml",
] as const;

/** Invalidate cached getSiteContent() (call after Admin → Settings saves). */
export function revalidateSiteSettingsCache() {
  revalidateTag(SITE_SETTINGS_TAG, { expire: 0 });
}

/** Bust cached public pages after CMS writes. */
export function revalidatePublicSite(extraPaths: string[] = []) {
  revalidatePath("/", "layout");
  const paths = new Set<string>([...PUBLIC_PATHS, ...extraPaths]);
  for (const path of paths) {
    revalidatePath(path);
  }
}
