import { COMPANY_NAME } from "@/lib/brand";

type AgentInput = {
  name?: string;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  url: string;
};

export function realEstateAgentJsonLd(input: AgentInput) {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: input.name || COMPANY_NAME,
    url: input.url,
    telephone: input.phone || undefined,
    email: input.email || undefined,
    address: input.address
      ? {
          "@type": "PostalAddress",
          streetAddress: input.address,
          addressCountry: "PT",
        }
      : undefined,
    areaServed: "PT",
  };
}

type ListingInput = {
  url: string;
  title: string;
  description?: string | null;
  price: number;
  operation: string;
  rooms?: string | null;
  bathrooms?: number | null;
  areaUtil?: number | null;
  propertyType?: string | null;
  council?: string | null;
  district?: string | null;
  image?: string | null;
  reference?: string | null;
};

export function realEstateListingJsonLd(input: ListingInput) {
  const residenceType =
    input.propertyType === "moradia" ? "SingleFamilyResidence" : "Apartment";
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: input.title,
    description: input.description || undefined,
    url: input.url,
    image: input.image || undefined,
    sku: input.reference || undefined,
    offers: {
      "@type": "Offer",
      price: input.price,
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      businessFunction:
        input.operation === "arrendamento"
          ? "https://schema.org/LeaseOut"
          : "https://schema.org/Sell",
    },
    about: {
      "@type": residenceType,
      name: input.title,
      numberOfRooms: input.rooms || undefined,
      numberOfBathroomsTotal: input.bathrooms ?? undefined,
      floorSize: input.areaUtil
        ? { "@type": "QuantitativeValue", value: input.areaUtil, unitCode: "MTK" }
        : undefined,
      address: {
        "@type": "PostalAddress",
        addressLocality: input.council || undefined,
        addressRegion: input.district || undefined,
        addressCountry: "PT",
      },
    },
  };
}
