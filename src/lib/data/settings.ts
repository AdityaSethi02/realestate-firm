import { brand } from "@/lib/brand";
import { getPrisma, hasDatabase } from "@/lib/db";
import type { SiteContact } from "@/types/content";

export async function getSiteContact(): Promise<SiteContact> {
  const fallback: SiteContact = {
    email: brand.contact.email,
    phone: brand.contact.phone,
    whatsapp: brand.contact.whatsapp,
    address: brand.contact.address,
    hours: brand.contact.hours,
    social: {
      instagram: brand.social.instagram,
      facebook: brand.social.facebook,
      youtube: brand.social.youtube,
    },
  };

  if (!hasDatabase()) return fallback;

  try {
    const row = await getPrisma().siteSettings.findUnique({ where: { id: "default" } });
    if (!row) return fallback;
    return {
      email: row.email,
      phone: row.phone,
      whatsapp: row.whatsapp,
      address: row.address,
      hours: row.hours,
      social: {
        instagram: row.instagram || brand.social.instagram,
        facebook: row.facebook || brand.social.facebook,
        youtube: row.youtube || brand.social.youtube,
      },
    };
  } catch {
    return fallback;
  }
}

export { whatsappLinkFromContact } from "@/lib/contact";
