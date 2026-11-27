/** Estimativa indicativa de prestação de crédito habitação. */

export type MortgageInput = {
  price: number;
  downPayment: number;
  years: number;
  annualRatePercent: number;
};

export type MortgageResult = {
  loanAmount: number;
  monthlyPayment: number;
  totalPaid: number;
  totalInterest: number;
  months: number;
};

export function calculateMortgage(input: MortgageInput): MortgageResult | null {
  const price = Math.max(0, input.price);
  const down = Math.min(Math.max(0, input.downPayment), price);
  const years = Math.min(Math.max(1, Math.round(input.years)), 50);
  const annual = Math.max(0, input.annualRatePercent);
  const loanAmount = price - down;
  const months = years * 12;
  if (loanAmount <= 0 || months <= 0) {
    return { loanAmount: 0, monthlyPayment: 0, totalPaid: 0, totalInterest: 0, months };
  }
  if (annual === 0) {
    const monthlyPayment = loanAmount / months;
    return {
      loanAmount,
      monthlyPayment,
      totalPaid: loanAmount,
      totalInterest: 0,
      months,
    };
  }
  const r = annual / 100 / 12;
  const factor = Math.pow(1 + r, months);
  const monthlyPayment = (loanAmount * r * factor) / (factor - 1);
  const totalPaid = monthlyPayment * months;
  return {
    loanAmount,
    monthlyPayment,
    totalPaid,
    totalInterest: totalPaid - loanAmount,
    months,
  };
}

export function formatEuroPrecise(value: number) {
  return new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}
