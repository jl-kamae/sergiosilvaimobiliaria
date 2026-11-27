import { useState } from "react";
import { Mail } from "lucide-react";
import { previewEmailCatalog } from "@/lib/email-templates";

export function BoEmailPreview() {
  const catalog = previewEmailCatalog();
  const [active, setActive] = useState(catalog[0]?.id ?? "");
  const current = catalog.find((item) => item.id === active) ?? catalog[0];

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-md border border-border bg-[linear-gradient(135deg,var(--gold-soft)_0%,var(--background)_48%,var(--secondary)_100%)] px-6 py-8 shadow-soft sm:px-8">
        <div className="relative max-w-2xl">
          <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-gold-deep">
            <Mail className="size-3.5" />
            Comunicação
          </p>
          <h1 className="mt-3 font-display text-4xl leading-tight">Templates de email</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Pré-visualização de todos os emails de marca: alertas do site, confirmações ao cliente e os
            6 templates Auth (confirmação, convite, magic link, alteração de email, recuperação e
            reautenticação). Em More → Emails na Lovable, use «Customize auth emails» / publique para
            o Auth deixar de enviar o modelo genérico.
          </p>
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        {catalog.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActive(item.id)}
            className={`rounded-md border px-3 py-2 text-xs transition-colors ${
              item.id === current?.id
                ? "border-gold bg-gold-soft text-foreground"
                : "border-border bg-card text-muted-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {current && (
        <section className="overflow-hidden rounded-md border border-border bg-card shadow-soft">
          <div className="border-b border-border px-5 py-4">
            <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Assunto</p>
            <p className="mt-1 text-sm font-medium">{current.subject}</p>
          </div>
          <iframe
            title={current.label}
            srcDoc={current.html}
            className="min-h-[640px] w-full bg-white"
            sandbox=""
          />
        </section>
      )}
    </div>
  );
}
