import { unstable_cache } from "next/cache";
import { seedSiteDefaults } from "@/lib/brand";
import { getPrisma, hasDatabase } from "@/lib/db";
import type {
  ContentBlock,
  EnquiryInterest,
  SiteContact,
  SiteContent,
} from "@/types/content";
import type { Prisma } from "@/generated/prisma";

export const SITE_SETTINGS_TAG = "site-settings";

function asBlocks(value: unknown, fallback: readonly ContentBlock[]): ContentBlock[] {
  if (!Array.isArray(value)) return [...fallback];
  return value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const row = item as Record<string, unknown>;
      const title = typeof row.title === "string" ? row.title.trim() : "";
      const desc = typeof row.desc === "string" ? row.desc.trim() : "";
      if (!title || !desc) return null;
      return { title, desc };
    })
    .filter((item): item is ContentBlock => Boolean(item));
}

function asInterests(
  value: unknown,
  fallback: readonly EnquiryInterest[],
): EnquiryInterest[] {
  if (!Array.isArray(value)) return [...fallback];
  return value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const row = item as Record<string, unknown>;
      const v = typeof row.value === "string" ? row.value.trim() : "";
      const label = typeof row.label === "string" ? row.label.trim() : "";
      if (!v || !label) return null;
      return { value: v, label };
    })
    .filter((item): item is EnquiryInterest => Boolean(item));
}

function asStringList(value: unknown, fallback: readonly string[]): string[] {
  if (!Array.isArray(value)) return [...fallback];
  return value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);
}

export function siteSettingsCreateFromSeed(): Prisma.SiteSettingsCreateInput {
  const d = seedSiteDefaults;
  return {
    id: "default",
    email: d.contact.email,
    phone: d.contact.phone,
    whatsapp: d.contact.whatsapp,
    address: d.contact.address,
    hours: d.contact.hours,
    instagram: d.social.instagram,
    facebook: d.social.facebook,
    youtube: d.social.youtube,
    name: d.name,
    tagline: d.tagline,
    location: d.location,
    founderName: d.founder.name,
    founderTitle: d.founder.title,
    founderExperienceYears: d.founder.experienceYears,
    founderClientsServed: d.founder.clientsServed,
    founderBio: d.founder.bio,
    founderPhotoUrl: d.founder.photoUrl,
    aboutIntro: d.aboutIntro,
    aboutLocationBlurb: d.aboutLocationBlurb,
    vision: d.vision,
    mission: d.mission,
    statsYears: d.stats.years,
    statsClients: d.stats.clients,
    statsLocalities: d.stats.localities,
    statsListings: d.stats.listings,
    partners: [...d.partners],
    whyUs: d.whyUs.map((x) => ({ ...x })),
    pillars: d.pillars.map((x) => ({ ...x })),
    enquiryInterests: d.enquiryInterests.map((x) => ({ ...x })),
    imageHero: d.images.hero,
    imageAbout: d.images.about,
    imageCity: d.images.city,
  };
}

function mapRow(row: {
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  hours: string;
  instagram: string | null;
  facebook: string | null;
  youtube: string | null;
  name: string;
  tagline: string;
  location: string;
  founderName: string;
  founderTitle: string;
  founderExperienceYears: number;
  founderClientsServed: number;
  founderBio: string;
  founderPhotoUrl: string;
  aboutIntro: string;
  aboutLocationBlurb: string;
  vision: string;
  mission: string;
  statsYears: number;
  statsClients: number;
  statsLocalities: number;
  statsListings: number;
  partners: unknown;
  whyUs: unknown;
  pillars: unknown;
  enquiryInterests: unknown;
  imageHero: string;
  imageAbout: string;
  imageCity: string;
}): SiteContent {
  const d = seedSiteDefaults;
  return {
    name: row.name || d.name,
    tagline: row.tagline || d.tagline,
    location: row.location || d.location,
    founder: {
      name: row.founderName || d.founder.name,
      title: row.founderTitle || d.founder.title,
      experienceYears: row.founderExperienceYears || d.founder.experienceYears,
      clientsServed: row.founderClientsServed || d.founder.clientsServed,
      bio: row.founderBio || d.founder.bio,
      photoUrl: row.founderPhotoUrl || d.founder.photoUrl,
    },
    aboutIntro: row.aboutIntro || d.aboutIntro,
    aboutLocationBlurb: row.aboutLocationBlurb || d.aboutLocationBlurb,
    vision: row.vision || d.vision,
    mission: row.mission || d.mission,
    stats: {
      years: row.statsYears || d.stats.years,
      clients: row.statsClients || d.stats.clients,
      localities: row.statsLocalities || d.stats.localities,
      listings: row.statsListings || d.stats.listings,
    },
    partners: asStringList(row.partners, d.partners),
    whyUs: asBlocks(row.whyUs, d.whyUs),
    pillars: asBlocks(row.pillars, d.pillars),
    enquiryInterests: asInterests(row.enquiryInterests, d.enquiryInterests),
    images: {
      hero: row.imageHero || d.images.hero,
      about: row.imageAbout || d.images.about,
      city: row.imageCity || d.images.city,
    },
    contact: {
      email: row.email,
      phone: row.phone,
      whatsapp: row.whatsapp,
      address: row.address,
      hours: row.hours,
      social: {
        instagram: row.instagram || "",
        facebook: row.facebook || "",
        youtube: row.youtube || "",
      },
    },
  };
}

/** Ensures a settings row exists (seed defaults). Used by admin + first public read. */
export async function ensureSiteSettings() {
  if (!hasDatabase()) {
    throw new Error("Database is not configured");
  }
  const prisma = getPrisma();
  const existing = await prisma.siteSettings.findUnique({ where: { id: "default" } });
  if (existing) return existing;
  return prisma.siteSettings.create({ data: siteSettingsCreateFromSeed() });
}

const loadSiteContentCached = unstable_cache(
  async (): Promise<SiteContent> => {
    const row = await ensureSiteSettings();
    return mapRow(row);
  },
  ["site-content-default"],
  { tags: [SITE_SETTINGS_TAG], revalidate: false },
);

export async function getSiteContent(): Promise<SiteContent> {
  if (!hasDatabase()) {
    throw new Error("Site content requires a database. Run seed after configuring DATABASE_URL.");
  }
  return loadSiteContentCached();
}

export async function getSiteContact(): Promise<SiteContact> {
  const content = await getSiteContent();
  return content.contact;
}

export { whatsappLinkFromContact } from "@/lib/contact";
