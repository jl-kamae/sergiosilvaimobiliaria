import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { calculateMortgage, formatEuroPrecise } from "@/lib/mortgage";

type MortgageSimulatorProps = {
  price: number;
  operation: string;
};

export function MortgageSimulator({ price, operation }: MortgageSimulatorProps) {
  if (operation !== "venda" || price <= 0) return null;

  const [downPayment, setDownPayment] = useState(Math.round(price * 0.2));
  const [years, setYears] = useState(30);
  const [rate, setRate] = useState(3.5);
  const result = calculateMortgage({ price, downPayment, years, annualRatePercent: rate });

  return (
    <section className="mt-10 border-t border-border pt-9">
      <p className="text-xs font-medium uppercase text-gold-deep">Simulador de crédito</p>
      <h2 className="mt-3 text-2xl">Estimativa de prestação mensal</h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
        Indique a entrada, o prazo e uma taxa aproximada. O resultado é apenas orientativo e não constitui proposta de crédito.
      </p>
      <div className="mt-6 grid gap-5 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="down">Entrada (€)</Label>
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
          <Label htmlFor="years">Prazo (anos)</Label>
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
          <Label htmlFor="rate">Taxa anual (%)</Label>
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
          <p className="text-xs uppercase text-muted-foreground">Prestação estimada</p>
          <p className="mt-2 font-display text-3xl">{formatEuroPrecise(result.monthlyPayment)}<span className="text-base text-muted-foreground"> / mês</span></p>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Financiamento de {formatEuroPrecise(result.loanAmount)} · total de juros estimado {formatEuroPrecise(result.totalInterest)} · {result.months} meses
          </p>
        </div>
      )}
    </section>
  );
}
