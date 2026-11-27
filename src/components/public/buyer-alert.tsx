import { useState, useTransition } from "react";
import { ArrowRight, Bell } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitBuyerAlert } from "@/lib/leads.functions";
import { councils } from "@/lib/valuation";
import { HoneypotField } from "@/components/public/honeypot-field";
import { GdprConsent } from "@/components/public/gdpr-consent";
import { useLocale } from "@/components/public/locale-provider";

export function BuyerAlert() {
  const { t } = useLocale();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [council, setCouncil] = useState("Guarda");
  const [typology, setTypology] = useState("T3");
  const [budget, setBudget] = useState("");
  const [details, setDetails] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!consent) {
      toast.error(t("visit.consentError"));
      return;
    }
    if (!email.trim() && !phone.trim()) {
      toast.error(t("alert.contactRequired"));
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
            company_website: honeypot,
            council,
            typology,
            budgetMax: budget ? Number(budget) : undefined,
            details: details.trim(),
          },
        });
        setDone(true);
        toast.success(t("alert.success"));
      } catch (error) {
        toast.error(error instanceof Error ? error.message : t("alert.error"));
      }
    });
  }

  if (done) {
    return (
      <section className="border-y border-border bg-paper px-5 py-14 sm:px-8 sm:py-16">
        <div className="public-enter mx-auto max-w-3xl text-center">
          <p className="text-xs font-medium uppercase text-gold-deep">{t("alert.active")}</p>
          <h2 className="mt-4 text-3xl">{t("alert.doneTitle")}</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{t("alert.doneText")}</p>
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
            {t("alert.title")}
          </p>
          <h2 className="mt-4 text-3xl leading-tight sm:text-4xl">{t("alert.heading")}</h2>
          <p className="mt-5 max-w-md text-sm leading-7 text-muted-foreground">{t("alert.body")}</p>
        </div>
        <form onSubmit={submit} className="relative grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="buyer-name">{t("alert.name")}</Label>
            <Input id="buyer-name" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="buyer-email">{t("alert.email")}</Label>
            <Input id="buyer-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="buyer-phone">{t("alert.phone")}</Label>
            <Input id="buyer-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="buyer-council">{t("alert.zone")}</Label>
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
            <Label htmlFor="buyer-typo">{t("alert.typology")}</Label>
            <select
              id="buyer-typo"
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm"
              value={typology}
              onChange={(e) => setTypology(e.target.value)}
            >
              {["T0", "T1", "T2", "T3", "T4", "T5+", "Indiferente"].map((tip) => (
                <option key={tip} value={tip}>
                  {tip}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="buyer-budget">{t("alert.budget")}</Label>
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
            <Label htmlFor="buyer-details">{t("alert.details")}</Label>
            <Textarea
              id="buyer-details"
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder={t("alert.detailsPlaceholder")}
            />
          </div>
          <HoneypotField value={honeypot} onChange={setHoneypot} />
          <GdprConsent purpose="alerta_comprador" checked={consent} onChange={setConsent} />
          <div className="sm:col-span-2">
            <Button
              type="submit"
              size="lg"
              className="bg-gold text-accent-foreground hover:bg-gold-soft"
              disabled={pending || !name.trim() || !consent}
            >
              {pending ? t("alert.saving") : t("alert.submit")}
              <ArrowRight />
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
