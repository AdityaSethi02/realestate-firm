import { seedSiteDefaults } from "@/lib/brand";
import type { SiteContent } from "@/types/content";

/** Pure seed-shaped SiteContent for build/fallback when DB is unavailable. */
export function siteContentFromSeed(): SiteContent {
  const d = seedSiteDefaults;
  return {
    name: d.name,
    tagline: d.tagline,
    location: d.location,
    founder: { ...d.founder },
    aboutIntro: d.aboutIntro,
    aboutLocationBlurb: d.aboutLocationBlurb,
    vision: d.vision,
    mission: d.mission,
    stats: { ...d.stats },
    partners: [...d.partners],
    whyUs: d.whyUs.map((x) => ({ ...x })),
    pillars: d.pillars.map((x) => ({ ...x })),
    enquiryInterests: d.enquiryInterests.map((x) => ({ ...x })),
    images: { ...d.images },
    contact: {
      email: d.contact.email,
      phone: d.contact.phone,
      whatsapp: d.contact.whatsapp,
      address: d.contact.address,
      hours: d.contact.hours,
      social: { ...d.social },
    },
  };
}
