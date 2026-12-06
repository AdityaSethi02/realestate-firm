import { revalidatePath } from "next/cache";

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

/** Bust cached public pages after CMS writes. */
export function revalidatePublicSite(extraPaths: string[] = []) {
  revalidatePath("/", "layout");
  const paths = new Set<string>([...PUBLIC_PATHS, ...extraPaths]);
  for (const path of paths) {
    revalidatePath(path);
  }
}
