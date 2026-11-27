import { describe, expect, it } from "vitest";
import { calculateMortgage } from "@/lib/mortgage";

describe("calculateMortgage", () => {
  it("estimates a monthly payment for a typical home loan", () => {
    const result = calculateMortgage({
      price: 250_000,
      downPayment: 50_000,
      years: 30,
      annualRatePercent: 3.5,
    });
    expect(result).not.toBeNull();
    expect(result!.loanAmount).toBe(200_000);
    expect(result!.monthlyPayment).toBeGreaterThan(800);
    expect(result!.monthlyPayment).toBeLessThan(1_000);
    expect(result!.totalInterest).toBeGreaterThan(0);
  });

  it("handles zero interest as a straight amortisation", () => {
    const result = calculateMortgage({
      price: 120_000,
      downPayment: 20_000,
      years: 10,
      annualRatePercent: 0,
    });
    expect(result!.monthlyPayment).toBeCloseTo(100_000 / 120, 5);
    expect(result!.totalInterest).toBe(0);
  });
});
