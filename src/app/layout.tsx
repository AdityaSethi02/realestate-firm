import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import { Fraunces, Manrope } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import { FavoritesProvider } from "@/components/providers/favorites-provider";
import { SiteContactProvider } from "@/components/providers/site-contact-provider";
import { ToastProvider } from "@/components/providers/toast-provider";
import { ToastContainer } from "@/components/feedback/toast-container";
import { seedSiteDefaults } from "@/lib/brand";
import { getSiteContent } from "@/lib/data/settings";
import { siteContentFromSeed } from "@/lib/site-content-defaults";
import { themeToCssVars } from "@/lib/themes";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl =
  process.env.APP_URL?.replace(/\/$/, "") || "https://tandonrealty.vercel.app";

export async function generateMetadata(): Promise<Metadata> {
  let name: string = seedSiteDefaults.name;
  let tagline: string = seedSiteDefaults.tagline;
  let location: string = seedSiteDefaults.location;
  try {
    const site = await getSiteContent();
    name = site.name;
    tagline = site.tagline;
    location = site.location;
  } catch {
    // Build/preview without DB still gets seed metadata.
  }
  const city = location.split(",")[0]?.trim() || location;
  const description = `${tagline} — trusted property advisors in ${city}.`;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: name,
      template: `%s | ${name}`,
    },
    description,
    applicationName: name,
    icons: {
      icon: [{ url: "/icon.png", type: "image/png" }, { url: "/favicon.ico" }],
      apple: [{ url: "/apple-icon.png", type: "image/png" }],
    },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: siteUrl,
      siteName: name,
      title: name,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: name,
      description,
    },
    alternates: {
      canonical: "/",
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const themeStyle = themeToCssVars() as CSSProperties;
  let content = siteContentFromSeed();
  try {
    content = await getSiteContent();
  } catch {
    // Keep seed content if DB is unreachable during build of global pages (e.g. not-found).
  }

  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${manrope.variable} h-full antialiased`}
      style={themeStyle}
    >
      <body className="min-h-full flex flex-col">
        <SiteContactProvider content={content}>
          <FavoritesProvider>
            <ToastProvider>
              {children}
              <ToastContainer />
            </ToastProvider>
          </FavoritesProvider>
        </SiteContactProvider>
        <Analytics />
      </body>
    </html>
  );
}
