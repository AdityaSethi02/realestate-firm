import type {
  ListingStatus as DbListingStatus,
  PropertyType as DbPropertyType,
  Property as DbProperty,
  PropertyImage,
  Area as DbArea,
} from "@/generated/prisma";
import type { Amenity, Area, ListingStatus, Property, PropertyType } from "@/types/listing";

const statusToUi: Record<DbListingStatus, ListingStatus> = {
  FOR_SALE: "For Sale",
  FOR_RENT: "For Rent",
  FOR_LEASE: "For Lease",
};

const statusToDb: Record<ListingStatus, DbListingStatus> = {
  "For Sale": "FOR_SALE",
  "For Rent": "FOR_RENT",
  "For Lease": "FOR_LEASE",
};

const typeToUi: Record<DbPropertyType, PropertyType> = {
  APARTMENT: "Apartment",
  VILLA: "Villa",
  PLOT: "Plot",
  COMMERCIAL: "Commercial",
  HERITAGE_HOME: "Heritage Home",
};

const typeToDb: Record<PropertyType, DbPropertyType> = {
  Apartment: "APARTMENT",
  Villa: "VILLA",
  Plot: "PLOT",
  Commercial: "COMMERCIAL",
  "Heritage Home": "HERITAGE_HOME",
};

export function listingStatusToUi(status: DbListingStatus): ListingStatus {
  return statusToUi[status];
}

export function listingStatusToDb(status: ListingStatus): DbListingStatus {
  return statusToDb[status];
}

export function propertyTypeToUi(type: DbPropertyType): PropertyType {
  return typeToUi[type];
}

export function propertyTypeToDb(type: PropertyType): DbPropertyType {
  return typeToDb[type];
}

type PropertyWithRelations = DbProperty & {
  images: PropertyImage[];
  area: Pick<DbArea, "name">;
};

export function mapProperty(row: PropertyWithRelations): Property {
  const ordered = [...row.images].sort((a, b) => a.sortOrder - b.sortOrder);
  const images = ordered.map((img) => img.url);
  const cover =
    ordered.find((img) => img.isCover)?.url ?? images[0] ?? "";

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    location: row.location,
    locality: row.area.name,
    address: row.address,
    type: propertyTypeToUi(row.type),
    status: listingStatusToUi(row.status),
    description: row.description,
    about: row.about,
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    areaSqFt: row.areaSqFt,
    price: row.price,
    priceLabel: row.priceLabel,
    amenities: row.amenities as Amenity[],
    highlights: row.highlights,
    featured: row.featured,
    published: row.published,
    mapUrl: row.mapUrl,
    mapLat: row.mapLat,
    mapLng: row.mapLng,
    coverImage: cover,
    images,
    galleryCount: images.length,
  };
}

export function mapArea(row: DbArea): Area {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    description: row.description,
    highlights: row.highlights,
    image: row.image,
  };
}
