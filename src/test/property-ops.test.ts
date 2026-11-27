import { describe, expect, it } from "vitest";
import { extractOps, mergeFeatures, publicFeatures, emptyOps } from "@/lib/property-ops";

describe("property ops privacy helpers", () => {
  it("stores owner/CMI privately and strips them from public features", () => {
    const ops = {
      ...emptyOps(),
      owner_name: "Maria Silva",
      contract_type: "exclusividade" as const,
      commission_percent: 5,
      proposals: [
        {
          id: "1",
          amount: 200000,
          counter_amount: 210000,
          status: "contraproposta" as const,
          note: "Primeira oferta",
          created_at: "2026-01-01T00:00:00.000Z",
        },
      ],
    };
    const merged = mergeFeatures(["garagem", "elevador"], ops);
    expect(publicFeatures(merged)).toEqual(["garagem", "elevador"]);
    expect(extractOps(merged).owner_name).toBe("Maria Silva");
    expect(extractOps(merged).proposals).toHaveLength(1);
  });
});
