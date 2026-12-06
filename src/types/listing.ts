export type ListingStatus = "For Sale" | "For Rent" | "For Lease";

export type PropertyType =
  | "Apartment"
  | "Villa"
  | "Plot"
  | "Commercial"
  | "Heritage Home";

export type Amenity =
  | "Parking"
  | "Lift"
  | "Power backup"
  | "Gated community"
  | "Security"
  | "Garden"
  | "Balcony"
  | "Air conditioning"
  | "Modular kitchen"
  | "Servant room"
  | "Clubhouse"
  | "Swimming pool"
  | "Wi-Fi"
  | "Furnished";

export interface Property {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  location: string;
  locality: string;
  address: string;
  type: PropertyType;
  status: ListingStatus;
  description: string;
  about: string;
  bedrooms: number;
  bathrooms: number;
  areaSqFt: number;
  price: number;
  priceLabel: string;
  amenities: Amenity[];
  highlights: string[];
  featured: boolean;
  published?: boolean;
  mapUrl?: string | null;
  mapLat?: number | null;
  mapLng?: number | null;
  coverImage: string;
  images: string[];
  galleryCount: number;
}

export interface Area {
  id?: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  highlights: string[];
  image: string;
}

export const allPropertyTypes: PropertyType[] = [
  "Apartment",
  "Villa",
  "Plot",
  "Commercial",
  "Heritage Home",
];

export const allListingStatuses: ListingStatus[] = [
  "For Sale",
  "For Rent",
  "For Lease",
];

export const allAmenities: Amenity[] = [
  "Parking",
  "Lift",
  "Power backup",
  "Gated community",
  "Security",
  "Garden",
  "Balcony",
  "Air conditioning",
  "Modular kitchen",
  "Servant room",
  "Clubhouse",
  "Swimming pool",
  "Wi-Fi",
  "Furnished",
];
