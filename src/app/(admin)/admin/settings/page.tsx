import { SettingsForm } from "@/components/admin/settings-form";
import { ensureSiteSettings } from "@/lib/data/settings";
import type { ContentBlock, EnquiryInterest } from "@/types/content";

export const dynamic = "force-dynamic";

function blocksToLines(value: unknown): string {
  if (!Array.isArray(value)) return "";
  return value
    .map((item) => {
      if (!item || typeof item !== "object") return "";
      const row = item as ContentBlock;
      return `${row.title ?? ""} | ${row.desc ?? ""}`.trim();
    })
    .filter(Boolean)
    .join("\n");
}

function interestsToLines(value: unknown): string {
  if (!Array.isArray(value)) return "";
  return value
    .map((item) => {
      if (!item || typeof item !== "object") return "";
      const row = item as EnquiryInterest;
      return `${row.value ?? ""} | ${row.label ?? ""}`.trim();
    })
    .filter(Boolean)
    .join("\n");
}

function partnersToLines(value: unknown): string {
  if (!Array.isArray(value)) return "";
  return value.filter((x): x is string => typeof x === "string").join("\n");
}

export default async function AdminSettingsPage() {
  const settings = await ensureSiteSettings();

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl">Settings</h1>
        <p className="text-sm text-muted">
          Brand, contact, founder, home content, enquiry options and marketing images.
        </p>
      </header>
      <SettingsForm
        initial={{
          email: settings.email,
          phone: settings.phone,
          whatsapp: settings.whatsapp,
          address: settings.address,
          hours: settings.hours,
          instagram: settings.instagram ?? "",
          facebook: settings.facebook ?? "",
          youtube: settings.youtube ?? "",
          name: settings.name,
          tagline: settings.tagline,
          location: settings.location,
          founderName: settings.founderName,
          founderTitle: settings.founderTitle,
          founderExperienceYears: settings.founderExperienceYears,
          founderClientsServed: settings.founderClientsServed,
          founderBio: settings.founderBio,
          founderPhotoUrl: settings.founderPhotoUrl,
          aboutIntro: settings.aboutIntro,
          aboutLocationBlurb: settings.aboutLocationBlurb,
          vision: settings.vision,
          mission: settings.mission,
          statsYears: settings.statsYears,
          statsClients: settings.statsClients,
          statsLocalities: settings.statsLocalities,
          statsListings: settings.statsListings,
          partners: partnersToLines(settings.partners),
          whyUs: blocksToLines(settings.whyUs),
          pillars: blocksToLines(settings.pillars),
          enquiryInterests: interestsToLines(settings.enquiryInterests),
          imageHero: settings.imageHero,
          imageAbout: settings.imageAbout,
          imageCity: settings.imageCity,
        }}
      />
    </div>
  );
}
