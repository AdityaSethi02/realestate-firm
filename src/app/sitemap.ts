import type { MetadataRoute } from "next";
import { listAreas } from "@/lib/data/areas";
import { getJournalPosts } from "@/lib/data/journal";
import { listPublishedProperties } from "@/lib/data/properties";

function siteUrl() {
  return (process.env.APP_URL || "https://tandonrealty.vercel.app").replace(/\/$/, "");
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/properties",
    "/areas",
    "/services",
    "/journal",
    "/about",
    "/testimonials",
    "/contact",
    "/privacy",
    "/terms",
  ].map((path) => ({
    url: `${base}${path || "/"}`,
    lastModified: new Date(),
    changeFrequency: path === "" || path === "/properties" ? "daily" : "weekly",
    priority: path === "" ? 1 : path === "/properties" ? 0.9 : 0.7,
  }));

  let properties: MetadataRoute.Sitemap = [];
  let areas: MetadataRoute.Sitemap = [];
  let journal: MetadataRoute.Sitemap = [];

  try {
    const [props, areaRows, posts] = await Promise.all([
      listPublishedProperties(),
      listAreas(),
      getJournalPosts(),
    ]);

    properties = props.map((p) => ({
      url: `${base}/properties/${p.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

    areas = areaRows.map((a) => ({
      url: `${base}/areas/${a.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

    journal = posts.map((p) => ({
      url: `${base}/journal/${p.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));
  } catch (error) {
    console.error("[sitemap] failed to load dynamic routes", error);
  }

  return [...staticRoutes, ...properties, ...areas, ...journal];
}
