/** Características filtráveis no catálogo público. */

export const amenityFilters = [
  { id: "garagem", label: "Garagem / estacionamento", match: [/garagem/i, /estacionamento/i, /parking/i] },
  { id: "elevador", label: "Elevador", match: [/elevador/i] },
  { id: "terraco", label: "Terraço / varanda", match: [/terra[cç]o/i, /varanda/i] },
  { id: "piscina", label: "Piscina", match: [/piscina/i] },
  { id: "ar_condicionado", label: "Ar condicionado", match: [/ar\s*condicionado/i, /\bac\b/i] },
] as const;

export type AmenityId = (typeof amenityFilters)[number]["id"];

export const amenityLabels = Object.fromEntries(amenityFilters.map((a) => [a.id, a.label])) as Record<
  AmenityId,
  string
>;

export function featuresHaveAmenity(features: unknown, amenityId: AmenityId) {
  const list = (Array.isArray(features) ? features : []).filter((f): f is string => typeof f === "string");
  const amenity = amenityFilters.find((a) => a.id === amenityId);
  if (!amenity) return false;
  return list.some((feature) => amenity.match.some((rx) => rx.test(feature)));
}

export function toggleAmenityFeature(features: string[], amenityId: AmenityId, enabled: boolean) {
  const label = amenityLabels[amenityId];
  const without = features.filter((f) => f !== label && !amenityFilters.find((a) => a.id === amenityId)?.match.some((rx) => rx.test(f)));
  return enabled ? [...without, label] : without;
}
