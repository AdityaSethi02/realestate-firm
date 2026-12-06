import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";
// Initial content lives under src/data/mock (seed-only; app runtime uses the DB).
import { areas as mockAreas } from "../src/data/mock/areas";
import { properties as mockProperties } from "../src/data/mock/properties";
import { journalPosts } from "../src/data/mock/journal";
import { faqs } from "../src/data/mock/faqs";
import { reviews } from "../src/data/mock/reviews";
import { siteSettingsCreateFromSeed } from "../src/lib/data/settings";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required to seed");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const typeMap = {
  Apartment: "APARTMENT",
  Villa: "VILLA",
  Plot: "PLOT",
  Commercial: "COMMERCIAL",
  "Heritage Home": "HERITAGE_HOME",
} as const;

const statusMap = {
  "For Sale": "FOR_SALE",
  "For Rent": "FOR_RENT",
  "For Lease": "FOR_LEASE",
} as const;

const defaultServices = [
  {
    title: "Property buying",
    desc: "End-to-end help buying homes, villas, plots and commercial spaces — right price, clean paperwork, faster closing.",
  },
  {
    title: "Property selling",
    desc: "Market valuation, listing, buyer screening and negotiation support until registration is done.",
  },
  {
    title: "Rentals & leasing",
    desc: "Match owners with reliable tenants, and help renters find the right home or office with clear agreements.",
  },
  {
    title: "Commercial advisory",
    desc: "Showrooms, offices and investment assets across Udaipur’s high-visibility corridors.",
  },
  {
    title: "Plots & land",
    desc: "Residential plots with clear title guidance and practical advice on build readiness.",
  },
  {
    title: "NRI investment advisory",
    desc: "Remote-first buying for clients abroad — video walkthroughs, power of attorney coordination, and compliant documentation handoffs.",
  },
  {
    title: "Legal & RERA compliance",
    desc: "Title clarity checks, RERA registration review where applicable, and coordination through registry — so surprises show up early, not at signing.",
  },
  {
    title: "Home loans & mortgages",
    desc: "Introductions to bank and NBFC options that fit your profile — competitive rates, faster sanction support, and NRI loan pathways.",
  },
  {
    title: "Interior consultation",
    desc: "Curated designer and contractor introductions when you want a move-in-ready plan without running the fit-out alone.",
  },
  {
    title: "Investment & resale strategy",
    desc: "Locality comparisons, rental potential, hold-vs-sell timing, and appreciation context for serious buyers and owners.",
  },
];

async function main() {
  console.log("Seeding areas…");
  for (const area of mockAreas) {
    await prisma.area.upsert({
      where: { slug: area.slug },
      create: {
        slug: area.slug,
        name: area.name,
        tagline: area.tagline,
        description: area.description,
        highlights: area.highlights,
        image: area.image,
      },
      update: {
        name: area.name,
        tagline: area.tagline,
        description: area.description,
        highlights: area.highlights,
        image: area.image,
      },
    });
  }

  const areaRows = await prisma.area.findMany();
  const areaIdByName = new Map(areaRows.map((a) => [a.name, a.id]));

  console.log("Seeding properties…");
  for (const property of mockProperties) {
    const areaId = areaIdByName.get(property.locality);
    if (!areaId) {
      console.warn(`Skipping ${property.slug}: no area for ${property.locality}`);
      continue;
    }

    await prisma.property.upsert({
      where: { slug: property.slug },
      create: {
        id: property.id,
        slug: property.slug,
        name: property.name,
        tagline: property.tagline,
        location: property.location,
        address: property.address,
        type: typeMap[property.type],
        status: statusMap[property.status],
        description: property.description,
        about: property.about,
        bedrooms: property.bedrooms,
        bathrooms: property.bathrooms,
        areaSqFt: property.areaSqFt,
        price: property.price,
        priceLabel: property.priceLabel,
        amenities: property.amenities,
        highlights: property.highlights,
        featured: property.featured,
        published: true,
        areaId,
        images: {
          create: property.images.map((url, index) => ({
            url,
            sortOrder: index,
            isCover: index === 0,
          })),
        },
      },
      update: {
        name: property.name,
        tagline: property.tagline,
        location: property.location,
        address: property.address,
        type: typeMap[property.type],
        status: statusMap[property.status],
        description: property.description,
        about: property.about,
        bedrooms: property.bedrooms,
        bathrooms: property.bathrooms,
        areaSqFt: property.areaSqFt,
        price: property.price,
        priceLabel: property.priceLabel,
        amenities: property.amenities,
        highlights: property.highlights,
        featured: property.featured,
        published: true,
        deletedAt: null,
        areaId,
      },
    });

    await prisma.propertyImage.deleteMany({ where: { propertyId: property.id } });
    await prisma.propertyImage.createMany({
      data: property.images.map((url, index) => ({
        propertyId: property.id,
        url,
        sortOrder: index,
        isCover: index === 0,
      })),
    });
  }

  console.log("Seeding journal…");
  for (const post of journalPosts) {
    await prisma.journalPost.upsert({
      where: { slug: post.slug },
      create: {
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        body: post.body,
        date: new Date(post.date),
        readMinutes: post.readMinutes,
        category: post.category,
        image: post.image,
        published: true,
      },
      update: {
        title: post.title,
        excerpt: post.excerpt,
        body: post.body,
        date: new Date(post.date),
        readMinutes: post.readMinutes,
        category: post.category,
        image: post.image,
        published: true,
      },
    });
  }

  console.log("Seeding FAQs…");
  const faqCount = await prisma.faq.count();
  if (faqCount === 0) {
    await prisma.faq.createMany({
      data: faqs.map((f, index) => ({
        question: f.question,
        answer: f.answer,
        sortOrder: index,
        page: "both",
        published: true,
      })),
    });
  }

  console.log("Seeding reviews…");
  for (const review of reviews) {
    await prisma.review.upsert({
      where: { id: review.id },
      create: {
        id: review.id,
        guestName: review.guestName,
        role: review.role,
        rating: review.rating,
        comment: review.comment,
        date: new Date(review.date),
        published: review.published,
        response: review.response ?? null,
        propertyId: review.propertyId ?? null,
      },
      update: {
        guestName: review.guestName,
        role: review.role,
        rating: review.rating,
        comment: review.comment,
        date: new Date(review.date),
        published: review.published,
        response: review.response ?? null,
        propertyId: review.propertyId ?? null,
      },
    });
  }

  console.log("Seeding services…");
  const serviceCount = await prisma.service.count();
  if (serviceCount === 0) {
    await prisma.service.createMany({
      data: defaultServices.map((s, index) => ({
        title: s.title,
        desc: s.desc,
        sortOrder: index,
        published: true,
      })),
    });
  }

  console.log("Seeding site settings…");
  const settingsData = siteSettingsCreateFromSeed();
  await prisma.siteSettings.upsert({
    where: { id: "default" },
    create: settingsData,
    update: {
      // Fill newly added CMS fields if this row already existed from an older seed.
      name: settingsData.name,
      tagline: settingsData.tagline,
      location: settingsData.location,
      founderName: settingsData.founderName,
      founderTitle: settingsData.founderTitle,
      founderExperienceYears: settingsData.founderExperienceYears,
      founderClientsServed: settingsData.founderClientsServed,
      founderBio: settingsData.founderBio,
      founderPhotoUrl: settingsData.founderPhotoUrl,
      aboutIntro: settingsData.aboutIntro,
      aboutLocationBlurb: settingsData.aboutLocationBlurb,
      vision: settingsData.vision,
      mission: settingsData.mission,
      statsYears: settingsData.statsYears,
      statsClients: settingsData.statsClients,
      statsLocalities: settingsData.statsLocalities,
      statsListings: settingsData.statsListings,
      partners: settingsData.partners,
      whyUs: settingsData.whyUs,
      pillars: settingsData.pillars,
      enquiryInterests: settingsData.enquiryInterests,
      imageHero: settingsData.imageHero,
      imageAbout: settingsData.imageAbout,
      imageCity: settingsData.imageCity,
    },
  });

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
