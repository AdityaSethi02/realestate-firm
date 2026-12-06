import { z } from "zod";

/*
 * Update schemas are derived with `.partial()` from "base" schemas that have NO
 * defaults (zod 4 applies defaults inside optional keys, which would reset
 * fields on PATCH). Create schemas extend the base with defaults.
 */

const nullableText = z
  .string()
  .trim()
  .nullable()
  .optional()
  .transform((v) => (v ? v : null));

// ---- Areas ----
const areaBase = z.object({
  slug: z.string().trim().min(1),
  name: z.string().trim().min(1),
  tagline: z.string().trim().min(1),
  description: z.string().trim().min(1),
  highlights: z.array(z.string().trim().min(1)),
  image: z.string().trim().min(1),
});
export const areaSchema = areaBase.extend({
  highlights: z.array(z.string().trim().min(1)).default([]),
});
export const areaUpdateSchema = areaBase.partial();

// ---- Journal ----
const journalBase = z.object({
  slug: z.string().trim().min(1),
  title: z.string().trim().min(1),
  excerpt: z.string().trim().min(1),
  body: z.array(z.string().trim().min(1)),
  date: z.coerce.date(),
  readMinutes: z.number().int().min(1),
  category: z.string().trim().min(1),
  image: z.string().trim().min(1),
  published: z.boolean(),
});
export const journalSchema = journalBase.extend({
  body: z.array(z.string().trim().min(1)).default([]),
  published: z.boolean().default(true),
});
export const journalUpdateSchema = journalBase.partial();

// ---- FAQs ----
export const faqPages = ["home", "services", "both"] as const;
const faqBase = z.object({
  question: z.string().trim().min(1),
  answer: z.string().trim().min(1),
  sortOrder: z.number().int(),
  page: z.enum(faqPages),
  published: z.boolean(),
});
export const faqSchema = faqBase.extend({
  sortOrder: z.number().int().default(0),
  page: z.enum(faqPages).default("both"),
  published: z.boolean().default(true),
});
export const faqUpdateSchema = faqBase.partial();

// ---- Reviews ----
const reviewBase = z.object({
  guestName: z.string().trim().min(1),
  role: z.string().trim().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(1),
  date: z.coerce.date(),
  published: z.boolean(),
  response: z.string().trim().nullable(),
  propertyId: z.string().trim().nullable(),
});
export const reviewSchema = reviewBase.extend({
  date: z.coerce.date().optional(),
  published: z.boolean().default(true),
  response: nullableText,
  propertyId: nullableText,
});
export const reviewUpdateSchema = reviewBase.partial();

// ---- Services ----
const serviceBase = z.object({
  title: z.string().trim().min(1),
  desc: z.string().trim().min(1),
  sortOrder: z.number().int(),
  published: z.boolean(),
});
export const serviceSchema = serviceBase.extend({
  sortOrder: z.number().int().default(0),
  published: z.boolean().default(true),
});
export const serviceUpdateSchema = serviceBase.partial();

const contentBlockSchema = z.object({
  title: z.string().trim().min(1),
  desc: z.string().trim().min(1),
});

const enquiryInterestSchema = z.object({
  value: z.string().trim().min(1),
  label: z.string().trim().min(1),
});

// ---- Settings (full site CMS) ----
export const settingsSchema = z.object({
  email: z.string().trim().min(1),
  phone: z.string().trim().min(1),
  whatsapp: z.string().trim().min(1),
  address: z.string().trim().min(1),
  hours: z.string().trim().min(1),
  instagram: nullableText,
  facebook: nullableText,
  youtube: nullableText,
  name: z.string().trim().min(1),
  tagline: z.string().trim().min(1),
  location: z.string().trim().min(1),
  founderName: z.string().trim().min(1),
  founderTitle: z.string().trim().min(1),
  founderExperienceYears: z.number().int().min(0),
  founderClientsServed: z.number().int().min(0),
  founderBio: z.string().trim().min(1),
  founderPhotoUrl: z.string().trim().min(1),
  aboutIntro: z.string().trim().min(1),
  aboutLocationBlurb: z.string().trim().min(1),
  vision: z.string().trim().min(1),
  mission: z.string().trim().min(1),
  statsYears: z.number().int().min(0),
  statsClients: z.number().int().min(0),
  statsLocalities: z.number().int().min(0),
  statsListings: z.number().int().min(0),
  partners: z.array(z.string().trim().min(1)).min(1),
  whyUs: z.array(contentBlockSchema).min(1),
  pillars: z.array(contentBlockSchema).min(1),
  enquiryInterests: z.array(enquiryInterestSchema).min(1),
  imageHero: z.string().trim().min(1),
  imageAbout: z.string().trim().min(1),
  imageCity: z.string().trim().min(1),
});
