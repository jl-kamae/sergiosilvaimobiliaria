import { describe, expect, it } from "vitest";
import { estimatePropertyValue, formatEuro, formatValuationSummary } from "@/lib/valuation";

describe("estimatePropertyValue", () => {
  it("returns a coherent indicative range for a Guarda apartment", () => {
    const estimate = estimatePropertyValue({
      propertyType: "apartamento",
      typology: "T3",
      areaUtil: 110,
      council: "Guarda",
      condition: "bom",
    });
    expect(estimate.mid).toBeGreaterThan(50_000);
    expect(estimate.low).toBeLessThan(estimate.mid);
    expect(estimate.high).toBeGreaterThan(estimate.mid);
    expect(estimate.eurPerSqm).toBeGreaterThan(500);
  });

  it("values renovated homes higher than homes needing works", () => {
    const base = {
      propertyType: "moradia" as const,
      typology: "T4" as const,
      areaUtil: 180,
      council: "Porto" as const,
    };
    const renovated = estimatePropertyValue({ ...base, condition: "renovado" });
    const toRenovate = estimatePropertyValue({ ...base, condition: "a_renovar" });
    expect(renovated.mid).toBeGreaterThan(toRenovate.mid);
  });

  it("values Lisboa above inland districts for the same property", () => {
    const base = {
      propertyType: "apartamento" as const,
      typology: "T2" as const,
      areaUtil: 85,
      condition: "bom" as const,
    };
    const lisboa = estimatePropertyValue({ ...base, council: "Lisboa" });
    const guarda = estimatePropertyValue({ ...base, council: "Guarda" });
    expect(lisboa.mid).toBeGreaterThan(guarda.mid);
  });

  it("formats a clear summary for the backoffice contact message", () => {
    const input = {
      propertyType: "apartamento" as const,
      typology: "T2" as const,
      areaUtil: 85,
      council: "Coimbra" as const,
      condition: "bom" as const,
    };
    const estimate = estimatePropertyValue(input);
    const summary = formatValuationSummary(input, estimate);
    expect(summary).toContain("avaliação gratuita");
    expect(summary).toContain("Coimbra");
    expect(summary).toContain(formatEuro(estimate.mid));
  });
});
