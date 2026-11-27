import { useState, useTransition } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { CalendarDays } from "lucide-react";
import { submitVisitRequest } from "@/lib/leads.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { HoneypotField } from "@/components/public/honeypot-field";
import { GdprConsent } from "@/components/public/gdpr-consent";

export function VisitRequestForm({
  propertyId,
  propertyTitle,
  propertyReference,
}: {
  propertyId: string;
  propertyTitle: string;
  propertyReference: string;
}) {
  const submit = useServerFn(submitVisitRequest);
  const [pending, start] = useTransition();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredAt, setPreferredAt] = useState("");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!consent) {
      toast.error("Confirme o consentimento para tratamento dos dados.");
      return;
    }
    if (!preferredAt) {
      toast.error("Indique a data e hora pretendidas.");
      return;
    }
    start(async () => {
      try {
        await submit({
          data: {
            propertyId,
            propertyTitle,
            propertyReference,
            name,
            email,
            phone,
            consent: true as const,
            company_website: honeypot,
            preferredAt: new Date(preferredAt).toISOString(),
            notes,
          },
        });
        toast.success("Pedido de visita enviado. Entramos em contacto em breve.");
        setName("");
        setEmail("");
        setPhone("");
        setPreferredAt("");
        setNotes("");
        setConsent(false);
        setHoneypot("");
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Não foi possível enviar o pedido.");
      }
    });
  }

  return (
    <section id="pedido-visita" className="mt-10 scroll-mt-24 rounded-md border border-border bg-paper p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <CalendarDays className="size-4 text-gold-deep" />
        <h2 className="text-xl">Pedir uma visita</h2>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        Indique a data e hora que prefere. Confirmamos disponibilidade consigo.
      </p>
      <form onSubmit={onSubmit} className="relative mt-5 grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="visit-name">Nome</Label>
          <Input id="visit-name" required value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="visit-when">Data e hora pretendidas</Label>
          <Input
            id="visit-when"
            type="datetime-local"
            required
            value={preferredAt}
            onChange={(e) => setPreferredAt(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="visit-email">Email</Label>
          <Input id="visit-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="visit-phone">Telefone</Label>
          <Input id="visit-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="visit-notes">Notas (opcional)</Label>
          <Textarea id="visit-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
        <HoneypotField value={honeypot} onChange={setHoneypot} />
        <GdprConsent purpose="visita" checked={consent} onChange={setConsent} />
        <div className="sm:col-span-2">
          <Button
            type="submit"
            className="bg-gold text-accent-foreground hover:bg-gold-soft"
            disabled={pending || !name.trim() || !consent || !preferredAt}
          >
            {pending ? "A enviar…" : "Pedir visita"}
          </Button>
        </div>
      </form>
    </section>
  );
}
