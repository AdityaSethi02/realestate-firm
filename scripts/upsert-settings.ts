import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";
import { siteSettingsCreateFromSeed } from "../src/lib/data/settings";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });
const d = siteSettingsCreateFromSeed();

async function main() {
  await prisma.siteSettings.upsert({
    where: { id: "default" },
    create: d,
    update: {
      name: d.name,
      tagline: d.tagline,
      location: d.location,
      founderName: d.founderName,
      founderTitle: d.founderTitle,
      founderExperienceYears: d.founderExperienceYears,
      founderClientsServed: d.founderClientsServed,
      founderBio: d.founderBio,
      founderPhotoUrl: d.founderPhotoUrl,
      aboutIntro: d.aboutIntro,
      aboutLocationBlurb: d.aboutLocationBlurb,
      vision: d.vision,
      mission: d.mission,
      statsYears: d.statsYears,
      statsClients: d.statsClients,
      statsLocalities: d.statsLocalities,
      statsListings: d.statsListings,
      partners: d.partners,
      whyUs: d.whyUs,
      pillars: d.pillars,
      enquiryInterests: d.enquiryInterests,
      imageHero: d.imageHero,
      imageAbout: d.imageAbout,
      imageCity: d.imageCity,
    },
  });
  console.log("Site settings upserted");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
