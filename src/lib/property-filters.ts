import { featuresHaveAmenity, type AmenityId, amenityFilters } from "@/lib/property-amenities";

export type PropertyFilters = {
  operacao: string;
  tipo: string;
  concelho: string;
  tipologia: string;
  precoMax: number;
  vista: string;
  areaMin: number;
  areaMax: number;
  wcMin: number;
  energia: string;
  amenities: AmenityId[];
  soFavoritos: boolean;
};

export const emptyFilters: PropertyFilters = {
  operacao: "",
  tipo: "",
  concelho: "",
  tipologia: "",
  precoMax: 0,
  vista: "lista",
  areaMin: 0,
  areaMax: 0,
  wcMin: 0,
  energia: "",
  amenities: [],
  soFavoritos: false,
};

type Filterable = {
  id?: string;
  operation: string;
  property_type?: string | null;
  council: string | null;
  rooms: string;
  price: number;
  bathrooms?: number | null;
  area_util?: number | null;
  energy_certificate?: string | null;
  features?: unknown;
};

/** Applies the public search filters; empty values mean "any". */
export function filterProperties<T extends Filterable>(list: T[], f: PropertyFilters, favoriteIds: string[] = []): T[] {
  return list.filter((p) => {
    if (f.soFavoritos && p.id && !favoriteIds.includes(p.id)) return false;
    if (f.operacao && p.operation !== f.operacao) return false;
    if (f.tipo && p.property_type !== f.tipo) return false;
    if (f.concelho && p.council !== f.concelho) return false;
    if (f.tipologia) {
      const ok =
        f.tipologia === "T4+"
          ? /^[TV]([4-9]|\d{2})/.test(p.rooms)
          : p.rooms.replace(/^V/, "T") === f.tipologia;
      if (!ok) return false;
    }
    if (f.precoMax && p.price > f.precoMax) return false;
    if (f.areaMin && (p.area_util == null || p.area_util < f.areaMin)) return false;
    if (f.areaMax && (p.area_util == null || p.area_util > f.areaMax)) return false;
    if (f.wcMin && (p.bathrooms == null || p.bathrooms < f.wcMin)) return false;
    if (f.energia && (p.energy_certificate ?? "").toUpperCase() !== f.energia.toUpperCase()) return false;
    for (const amenity of f.amenities) {
      if (!featuresHaveAmenity(p.features, amenity)) return false;
    }
    return true;
  });
}

export { amenityFilters };
