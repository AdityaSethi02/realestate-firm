import type { MetadataRoute } from "next";

function siteUrl() {
  return (process.env.APP_URL || "https://tandonrealty.vercel.app").replace(/\/$/, "");
}

export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/api/", "/account/", "/login"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
