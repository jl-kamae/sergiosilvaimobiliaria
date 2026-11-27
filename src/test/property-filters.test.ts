import { describe, it, expect } from "vitest";
import { filterProperties, emptyFilters } from "@/lib/property-filters";

const list = [
  {
    id: "a",
    operation: "venda",
    property_type: "moradia",
    council: "Guarda",
    rooms: "V4",
    price: 300000,
    bathrooms: 3,
    area_util: 180,
    energy_certificate: "B",
    features: ["Piscina", "Garagem / estacionamento"],
  },
  {
    id: "b",
    operation: "arrendamento",
    property_type: "apartamento",
    council: "Guarda",
    rooms: "T2",
    price: 700,
    bathrooms: 1,
    area_util: 70,
    energy_certificate: "C",
    features: ["Elevador"],
  },
  {
    id: "c",
    operation: "venda",
    property_type: "apartamento",
    council: "Covilhã",
    rooms: "T2",
    price: 150000,
    bathrooms: 2,
    area_util: 95,
    energy_certificate: "A",
    features: ["Ar condicionado", "Terraço / varanda"],
  },
];

describe("Filtros do site", () => {
  it("sem filtros mostra todos", () => expect(filterProperties(list, emptyFilters)).toHaveLength(3));
  it("filtra por venda e preço máximo", () =>
    expect(filterProperties(list, { ...emptyFilters, operacao: "venda", precoMax: 200000 }).map((p) => p.id)).toEqual([
      "c",
    ]));
  it("T4+ inclui moradias V4", () =>
    expect(filterProperties(list, { ...emptyFilters, tipologia: "T4+" }).map((p) => p.id)).toEqual(["a"]));
  it("filtra por área, WC, energia e amenity", () =>
    expect(
      filterProperties(list, {
        ...emptyFilters,
        areaMin: 90,
        wcMin: 2,
        energia: "A",
        amenities: ["ar_condicionado"],
      }).map((p) => p.id),
    ).toEqual(["c"]));
  it("filtra favoritos", () =>
    expect(filterProperties(list, { ...emptyFilters, soFavoritos: true }, ["b"]).map((p) => p.id)).toEqual(["b"]));
});
