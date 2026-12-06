/**
 * Seed / bootstrap defaults only.
 * Public site and admin runtime content come from SiteSettings in the DB.
 * Navigation stays in code (route structure).
 */
import { brandImages } from "@/lib/media";

export const seedSiteDefaults = {
  name: "Tandon Realty",
  tagline: "Buy · Sell · Rent in Udaipur",
  location: "Udaipur, Rajasthan, India",
  founder: {
    name: "Rajesh Mehta",
    title: "Founder & Principal Advisor",
    experienceYears: 18,
    clientsServed: 2500,
    bio: "Built on trust, transparent pricing advice, and end-to-end support from first site visit to registration. Whether you need a lake-belt apartment, a heritage haveli, a plot to build on, or a commercial space — we shortlist carefully and negotiate with your interests first.",
    photoUrl: brandImages.about,
  },
  aboutIntro:
    "We are a Udaipur real-estate firm helping families, investors and tenants buy, sell, rent and lease with clarity — not marketplace noise.",
  aboutLocationBlurb:
    "From the lake belt to emerging residential corridors, we know the streets, the paperwork, and the prices — so you don't have to learn the market alone.",
  vision:
    "To be Udaipur's most trusted real-estate partner — the first name people think of when buying, selling or renting property.",
  mission:
    "Make every property journey simple, safe and rewarding through local knowledge, verified listings and honest advice.",
  contact: {
    email: "hello@tandonrealty.in",
    phone: "+91 63762 71849",
    whatsapp: "+91 63762 71849",
    address: "MNS Vision, Udaipur, Rajasthan 313001",
    hours: "Open every day, 10:00 AM – 8:00 PM",
  },
  social: {
    instagram: "https://instagram.com/tandonrealty",
    facebook: "https://facebook.com/tandonrealty",
    youtube: "https://youtube.com/@tandonrealty",
  },
  stats: {
    years: 18,
    clients: 2500,
    localities: 12,
    listings: 40,
  },
  partners: [
    "Lakeview Builders",
    "Aravali Homes",
    "Udaipur Realty Group",
    "Meera Developers",
    "Cityscape Projects",
    "Heritage Estates",
  ],
  whyUs: [
    {
      title: "Verified & RERA-aware",
      desc: "We check title clarity and RERA registration before we recommend a property — fewer surprises at registration.",
    },
    {
      title: "Local market depth",
      desc: "Lake belt to emerging corridors — pricing, paperwork quirks, and which streets actually hold value.",
    },
    {
      title: "NRI-ready process",
      desc: "Video walkthroughs, power of attorney coordination, and clear updates across time zones.",
    },
    {
      title: "Beyond the handshake",
      desc: "Loan introductions, interior referrals, and resale timing advice when you need the next step.",
    },
  ],
  pillars: [
    {
      title: "Buy with clarity",
      desc: "Verified listings, fair pricing advice, and paperwork support through registration.",
    },
    {
      title: "Sell with confidence",
      desc: "Honest valuation and serious buyer outreach — without marketplace noise.",
    },
    {
      title: "Rent & lease simply",
      desc: "Homes and commercial spaces matched carefully for owners and tenants.",
    },
  ],
  enquiryInterests: [
    { value: "buy-apartment", label: "Buying an apartment" },
    { value: "buy-villa", label: "Buying a villa / home" },
    { value: "buy-plot", label: "Buying a plot" },
    { value: "commercial", label: "Commercial property" },
    { value: "rent", label: "Renting / leasing" },
    { value: "sell", label: "Selling my property" },
    { value: "nri", label: "NRI services" },
    { value: "loans", label: "Home loans" },
    { value: "interiors", label: "Interior consultation" },
    { value: "legal", label: "Legal & documentation" },
    { value: "investment", label: "Investment / resale advice" },
    { value: "other", label: "Something else" },
  ],
  images: {
    hero: brandImages.hero,
    about: brandImages.about,
    city: brandImages.city,
  },
} as const;

/** @deprecated Use SiteSettings / getSiteContent — kept as alias for seed scripts */
export const brand = {
  name: seedSiteDefaults.name,
  tagline: seedSiteDefaults.tagline,
  location: seedSiteDefaults.location,
  founder: seedSiteDefaults.founder,
  contact: seedSiteDefaults.contact,
  social: seedSiteDefaults.social,
  stats: seedSiteDefaults.stats,
  partners: seedSiteDefaults.partners,
} as const;

export const enquiryInterests = seedSiteDefaults.enquiryInterests;
export const whyUs = seedSiteDefaults.whyUs;

export const navigation = {
  main: [
    { label: "Properties", href: "/properties" },
    { label: "Areas", href: "/areas" },
    { label: "Services", href: "/services" },
    { label: "Journal", href: "/journal" },
    { label: "About", href: "/about" },
    { label: "Testimonials", href: "/testimonials" },
    { label: "Contact", href: "/contact" },
  ],
  guest: [{ label: "Saved", href: "/favorites" }],
  legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
  ],
} as const;
