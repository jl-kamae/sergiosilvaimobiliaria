import { useState, useTransition } from "react";
import { ArrowRight, Bell } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitBuyerAlert } from "@/lib/leads.functions";
import { councils } from "@/lib/valuation";

export function BuyerAlert() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [council, setCouncil] = useState("Guarda");
  const [typology, setTypology] = useState("T3");
  const [budget, setBudget] = useState("");
  const [details, setDetails] = useState("");
  const [consent, setConsent] = useState(false);
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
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
        await submitBuyerAlert({
          data: {
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            consent: true as const,
            council,
            typology,
            budgetMax: budget ? Number(budget) : undefined,
            details: details.trim(),
          },
        });
        setDone(true);
        toast.success("Alerta criado. Avisamos quando houver novidades.");
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Não foi possível guardar o alerta.");
      }
    });
  }

  if (done) {
    return (
      <section className="border-y border-border bg-paper px-5 py-14 sm:px-8 sm:py-16">
        <div className="public-enter mx-auto max-w-3xl text-center">
          <p className="text-xs font-medium uppercase text-gold-deep">Alerta activo</p>
          <h2 className="mt-4 text-3xl">Ficámos a saber o que procura.</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Assim que entrar um imóvel alinhado com o seu pedido, a equipa entra em contacto.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section id="alerta-imovel" className="scroll-mt-20 border-y border-border bg-paper px-5 py-14 sm:px-8 sm:py-16">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start">
        <div>
          <p className="flex items-center gap-2 text-xs font-medium uppercase text-gold-deep">
            <Bell className="size-3.5" />
            Não encontrou o que procura?
          </p>
          <h2 className="mt-4 text-3xl leading-tight sm:text-4xl">Diga-nos o que procura. Avisamos quando surgir.</h2>
          <p className="mt-5 max-w-md text-sm leading-7 text-muted-foreground">
            Deixe o perfil do imóvel ideal — tipologia, zona e orçamento. Com sede na Guarda e acompanhamento em todo o
            país, contactamo-lo quando houver uma oportunidade correspondente.
          </p>
        </div>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="buyer-name">Nome</Label>
            <Input id="buyer-name" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="buyer-email">Email</Label>
            <Input id="buyer-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="buyer-phone">Telefone</Label>
            <Input id="buyer-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="buyer-council">Zona / distrito</Label>
            <select
              id="buyer-council"
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm"
              value={council}
              onChange={(e) => setCouncil(e.target.value)}
            >
              {councils.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="buyer-typo">Tipologia</Label>
            <select
              id="buyer-typo"
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm"
              value={typology}
              onChange={(e) => setTypology(e.target.value)}
            >
              {["T0", "T1", "T2", "T3", "T4", "T5+", "Indiferente"].map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="buyer-budget">Orçamento máximo (€, opcional)</Label>
            <Input
              id="buyer-budget"
              type="number"
              min={0}
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="Ex.: 250000"
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="buyer-details">O que procura</Label>
            <Textarea
              id="buyer-details"
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Ex.: moradia com jardim, perto de escolas, para investir…"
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
              Autorizo a Sérgio Silva Imobiliária a contactar-me sobre imóveis alinhados com este pedido e a tratar os
              meus dados para esse fim, nos termos da{" "}
              <a href="/privacidade" className="underline underline-offset-4 hover:text-foreground">
                Política de Privacidade
              </a>
              .
            </span>
          </label>
          <div className="sm:col-span-2">
            <Button
              type="submit"
              size="lg"
              className="bg-gold text-accent-foreground hover:bg-gold-soft"
              disabled={pending || !name.trim() || !consent}
            >
              {pending ? "A guardar…" : "Criar alerta"}
              <ArrowRight />
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
