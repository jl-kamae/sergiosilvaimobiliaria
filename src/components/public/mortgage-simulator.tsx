import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { calculateMortgage, formatEuroPrecise } from "@/lib/mortgage";
import { useLocale } from "@/components/public/locale-provider";

type MortgageSimulatorProps = {
  price: number;
  operation: string;
};

export function MortgageSimulator({ price, operation }: MortgageSimulatorProps) {
  const { t } = useLocale();
  const [downPayment, setDownPayment] = useState(Math.round(price * 0.2));
  const [years, setYears] = useState(30);
  const [rate, setRate] = useState(3.5);

  if (operation !== "venda" || price <= 0) return null;

  const result = calculateMortgage({ price, downPayment, years, annualRatePercent: rate });

  return (
    <section className="mt-10 border-t border-border pt-9">
      <p className="text-xs font-medium uppercase text-gold-deep">{t("mortgage.kicker")}</p>
      <h2 className="mt-3 text-2xl">{t("mortgage.title")}</h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">{t("mortgage.text")}</p>
      <div className="mt-6 grid gap-5 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="down">{t("mortgage.down")}</Label>
          <Input
            id="down"
            type="number"
            min={0}
            max={price}
            value={downPayment}
            onChange={(e) => setDownPayment(Number(e.target.value) || 0)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="years">{t("mortgage.years")}</Label>
          <Input
            id="years"
            type="number"
            min={1}
            max={50}
            value={years}
            onChange={(e) => setYears(Number(e.target.value) || 1)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="rate">{t("mortgage.rate")}</Label>
          <Input
            id="rate"
            type="number"
            min={0}
            max={20}
            step={0.1}
            value={rate}
            onChange={(e) => setRate(Number(e.target.value) || 0)}
          />
        </div>
      </div>
      {result && (
        <div className="mt-7 border-y border-border py-6">
          <p className="text-xs uppercase text-muted-foreground">{t("mortgage.monthly")}</p>
          <p className="mt-2 font-display text-3xl">
            {formatEuroPrecise(result.monthlyPayment)}
            <span className="text-base text-muted-foreground"> {t("mortgage.perMonth")}</span>
          </p>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            {formatEuroPrecise(result.loanAmount)} · {formatEuroPrecise(result.totalInterest)} · {result.months}
          </p>
        </div>
      )}
    </section>
  );
}
