import { useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitValuationLead } from "@/lib/leads.functions";
import {
  councils,
  estimatePropertyValue,
  formatEuro,
  propertyConditions,
  propertyTypes,
  typologies,
  type CouncilId,
  type PropertyConditionId,
  type PropertyTypeId,
  type TypologyId,
  type ValuationEstimate,
  type ValuationInput,
} from "@/lib/valuation";

const steps = ["Tipo", "Área", "Local", "Estado", "Contacto"] as const;

const empty: ValuationInput = {
  propertyType: "apartamento",
  typology: "T3",
  areaUtil: 100,
  council: "Guarda",
  condition: "bom",
};

type ChoiceProps = {
  label: string;
  selected: boolean;
  onClick: () => void;
};

function Choice({ label, selected, onClick }: ChoiceProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md border px-4 py-3 text-left text-sm transition-colors ${
        selected
          ? "border-gold bg-gold-soft/50 text-foreground"
          : "border-border bg-background hover:border-gold/50"
      }`}
    >
      {label}
    </button>
  );
}

export function SellValuationWizard() {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<ValuationInput>(empty);
  const [estimate, setEstimate] = useState<ValuationEstimate | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();

  const progress = ((step + 1) / steps.length) * 100;

  function next() {
    if (step === 3) {
      setEstimate(estimatePropertyValue(values));
    }
    setStep((s) => Math.min(s + 1, steps.length - 1));
  }

  function back() {
    setStep((s) => Math.max(s - 1, 0));
  }

  function submit() {
    if (!consent) {
      toast.error("Confirme o consentimento para tratamento dos dados.");
      return;
    }
    if (!email.trim() && !phone.trim()) {
      toast.error("Indique um email ou telefone.");
      return;
    }
    startTransition(async () => {
      try {
        await submitValuationLead({
          data: {
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            consent: true as const,
            notes: notes.trim(),
            propertyType: values.propertyType,
            typology: values.typology,
            areaUtil: values.areaUtil,
            council: values.council,
            condition: values.condition,
          },
        });
        setDone(true);
        toast.success("Pedido enviado. A equipa entra em contacto em breve.");
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Não foi possível enviar o pedido.");
      }
    });
  }

  if (done && estimate) {
    return (
      <div className="public-enter mx-auto max-w-xl text-center">
        <p className="text-xs font-medium uppercase text-gold-deep">Pedido recebido</p>
        <h3 className="mt-4 text-3xl leading-tight">Obrigado. Vamos tratar do seu imóvel.</h3>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          A estimativa indicativa ficou entre {formatEuro(estimate.low)} e {formatEuro(estimate.high)}.
          A equipa Sérgio Silva Imobiliária contactá-lo-á para uma avaliação profissional gratuita.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8">
        <div className="flex items-center justify-between gap-4 text-xs uppercase tracking-wide text-muted-foreground">
          <span>
            Passo {step + 1} de {steps.length} · {steps[step]}
          </span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="mt-3 h-px overflow-hidden bg-border">
          <div
            className="h-full bg-gold transition-[width] duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {step === 0 && (
        <div className="public-enter space-y-8">
          <div>
            <h3 className="text-2xl">Que tipo de imóvel pretende vender?</h3>
            <p className="mt-2 text-sm text-muted-foreground">Escolha a opção que melhor descreve o seu imóvel.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {propertyTypes.map((type) => (
              <Choice
                key={type.id}
                label={type.label}
                selected={values.propertyType === type.id}
                onClick={() =>
                  setValues((v) => ({
                    ...v,
                    propertyType: type.id as PropertyTypeId,
                    typology: type.id === "terreno" || type.id === "loja" || type.id === "escritorio" ? "N/A" : v.typology === "N/A" ? "T3" : v.typology,
                  }))
                }
              />
            ))}
          </div>
          {values.propertyType === "apartamento" || values.propertyType === "moradia" ? (
            <div>
              <p className="mb-3 text-sm font-medium">Tipologia</p>
              <div className="flex flex-wrap gap-2">
                {typologies
                  .filter((t) => t !== "N/A")
                  .map((t) => (
                    <Choice
                      key={t}
                      label={t}
                      selected={values.typology === t}
                      onClick={() => setValues((v) => ({ ...v, typology: t as TypologyId }))}
                    />
                  ))}
              </div>
            </div>
          ) : null}
        </div>
      )}

      {step === 1 && (
        <div className="public-enter space-y-6">
          <div>
            <h3 className="text-2xl">Qual é a área útil?</h3>
            <p className="mt-2 text-sm text-muted-foreground">Indique a área em metros quadrados (m²).</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="area">Área útil (m²)</Label>
            <Input
              id="area"
              type="number"
              min={1}
              max={5000}
              value={values.areaUtil}
              onChange={(e) => setValues((v) => ({ ...v, areaUtil: Number(e.target.value) || 0 }))}
              className="max-w-xs text-lg"
            />
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="public-enter space-y-6">
          <div>
            <h3 className="text-2xl">Onde se situa o imóvel?</h3>
            <p className="mt-2 text-sm text-muted-foreground">Com sede na Guarda, acompanhamos imóveis em todo o país.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {councils.map((council) => (
              <Choice
                key={council}
                label={council}
                selected={values.council === council}
                onClick={() => setValues((v) => ({ ...v, council: council as CouncilId }))}
              />
            ))}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="public-enter space-y-6">
          <div>
            <h3 className="text-2xl">Em que estado se encontra?</h3>
            <p className="mt-2 text-sm text-muted-foreground">Ajuda-nos a afinar a estimativa indicativa.</p>
          </div>
          <div className="grid gap-3">
            {propertyConditions.map((condition) => (
              <Choice
                key={condition.id}
                label={condition.label}
                selected={values.condition === condition.id}
                onClick={() => setValues((v) => ({ ...v, condition: condition.id as PropertyConditionId }))}
              />
            ))}
          </div>
        </div>
      )}

      {step === 4 && estimate && (
        <div className="public-enter space-y-8">
          <div className="border-y border-border py-8 text-center">
            <p className="text-xs font-medium uppercase text-gold-deep">Estimativa indicativa</p>
            <p className="mt-4 font-display text-3xl sm:text-4xl">
              {formatEuro(estimate.low)} – {formatEuro(estimate.high)}
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              Referência aproximada de {formatEuro(estimate.mid)} · {formatEuro(estimate.eurPerSqm)}/m²
            </p>
            <p className="mx-auto mt-4 max-w-md text-xs leading-relaxed text-muted-foreground">
              Esta estimativa é apenas orientativa. A avaliação profissional gratuita da equipa considera visita
              ao imóvel, comparáveis recentes e o potencial de mercado.
            </p>
          </div>
          <div>
            <h3 className="text-2xl">Peça a avaliação gratuita da equipa</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Deixe os seus contactos. Respondemos com uma proposta de avaliação personalizada.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="name">Nome</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Telefone</Label>
              <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="notes">Notas (opcional)</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Morada aproximada, urgência da venda, ou o que quiser partilhar…"
              />
            </div>
            <label className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground sm:col-span-2">
              <input
                type="checkbox"
                className="mt-1 size-4 accent-[var(--gold-deep)]"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              <span>
                Autorizo a Sérgio Silva Imobiliária a contactar-me sobre este pedido de avaliação e a tratar os
                meus dados para esse fim, nos termos da{" "}
                <a href="/privacidade" className="underline underline-offset-4 hover:text-foreground">
                  Política de Privacidade
                </a>
                .
              </span>
            </label>
          </div>
        </div>
      )}

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        {step > 0 ? (
          <Button type="button" variant="ghost" onClick={back} disabled={pending}>
            <ArrowLeft />
            Anterior
          </Button>
        ) : (
          <span />
        )}
        {step < steps.length - 1 ? (
          <Button
            type="button"
            size="lg"
            className="bg-gold text-accent-foreground hover:bg-gold-soft"
            onClick={next}
            disabled={step === 1 && values.areaUtil < 1}
          >
            Continuar
            <ArrowRight />
          </Button>
        ) : (
          <Button
            type="button"
            size="lg"
            className="bg-gold text-accent-foreground hover:bg-gold-soft"
            onClick={submit}
            disabled={pending || !name.trim() || !consent}
          >
            {pending ? "A enviar…" : "Pedir avaliação gratuita"}
            <Check />
          </Button>
        )}
      </div>
    </div>
  );
}
