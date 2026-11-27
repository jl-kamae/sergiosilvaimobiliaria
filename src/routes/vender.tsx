import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { useQuery, queryOptions } from "@tanstack/react-query";
import { ArrowRight, Mail, Menu, Phone, X } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { BrandLockup } from "@/components/brand/brand-mark";
import { Button } from "@/components/ui/button";
import { SellValuationWizard } from "@/components/public/sell-valuation-wizard";
import { WhySellWithUs } from "@/components/public/why-sell-with-us";
import { COMPANY_NAME } from "@/lib/brand";
import exterior from "@/assets/casa-exterior.jpg.asset.json";

export const Route = createFileRoute("/vender")({
  head: () => ({
    meta: [
      { title: "Venda o seu imóvel — Avaliação gratuita | Sérgio Silva Imobiliária" },
      {
        name: "description",
        content:
          "Avaliação gratuita e plano de marketing completo para vender o seu imóvel em todo o país. Sede na Guarda. Fotografia profissional, divulgação e acompanhamento até à escritura.",
      },
      { property: "og:title", content: "Venda o seu imóvel — Sérgio Silva Imobiliária" },
      {
        property: "og:description",
        content: "Simule uma estimativa e peça a avaliação gratuita da equipa Sérgio Silva Imobiliária.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SellPage,
});

const settingsOptions = queryOptions({
  queryKey: ["public", "sell-page-settings"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("site_settings")
      .select("phone, email, address, public_content")
      .eq("id", 1)
      .maybeSingle();
    if (error) throw error;
    return data;
  },
});

function SellPage() {
  const hydrated = useHydrated();
  const { data: settings } = useQuery({ ...settingsOptions, enabled: hydrated });
  const [menuOpen, setMenuOpen] = useState(false);
  const email = settings?.email ?? "sergiojcsilva@hotmail.com";
  const phone = settings?.phone ?? "927 996 520";
  const raw = (settings?.public_content ?? {}) as Record<string, unknown>;
  const content = Object.fromEntries(
    Object.entries(raw).filter(([, v]) => typeof v === "string"),
  ) as Record<string, string>;
  const tel = `tel:+351${phone.replace(/\D/g, "").replace(/^351/, "")}`;

  return (
    <div className="min-h-screen bg-background">
      <header className="relative z-20 border-b border-border bg-background">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link to="/" aria-label="Sérgio Silva Imobiliária — início">
            <BrandLockup className="flex items-center gap-3" />
          </Link>
          <nav aria-label="Navegação principal" className="hidden items-center gap-7 md:flex">
            <Button variant="link" asChild className="px-0 text-sm">
              <Link to="/" hash="imoveis">
                Imóveis
              </Link>
            </Button>
            <Button variant="link" asChild className="px-0 text-sm">
              <Link to="/vender">Vender</Link>
            </Button>
            <Button variant="link" asChild className="px-0 text-sm">
              <Link to="/" hash="sobre">
                Sobre nós
              </Link>
            </Button>
            <Button variant="link" asChild className="px-0 text-sm">
              <Link to="/" hash="contactos">
                Contactos
              </Link>
            </Button>
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="outline" className="hidden sm:inline-flex">
              <a href={tel}>
                <Phone />
                {phone}
              </a>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
        {menuOpen && (
          <nav
            aria-label="Navegação móvel"
            className="absolute inset-x-0 top-20 flex flex-col border-b border-border bg-background p-5 shadow-soft"
          >
            {[
              ["Imóveis", "/#imoveis"],
              ["Vender", "/vender"],
              ["Sobre nós", "/#sobre"],
              ["Contactos", "/#contactos"],
            ].map(([label, href]) => (
              <Button key={label} variant="ghost" asChild className="justify-start">
                <a href={href} onClick={() => setMenuOpen(false)}>
                  {label}
                </a>
              </Button>
            ))}
          </nav>
        )}
      </header>

      <main>
        <section className="public-hero relative isolate flex items-center overflow-hidden bg-photo-overlay text-photo-foreground">
          <img
            src={
              content["hero_image"]
                ? `/api/public/site-image/hero?v=${encodeURIComponent(content["hero_image"])}`
                : exterior.url
            }
            alt="Fachada residencial com luz natural — fotografia ilustrativa"
            className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
            fetchPriority="high"
          />
          <div className="absolute inset-0 -z-10 bg-photo-overlay/50" />
          <div className="public-enter mx-auto w-full max-w-6xl px-5 pb-16 sm:px-8">
            <p className="flex items-center gap-2 text-sm font-medium">
              <span className="h-px w-8 bg-gold" />
              {content["sell_hero_kicker"] || "Avaliação gratuita · Todo o país"}
            </p>
            <h1 className="mt-6 max-w-xl text-4xl leading-[1.12] sm:text-6xl">
              Sérgio Silva
              <br />
              <span className="text-gold">Imobiliária</span>
            </h1>
            <p className="mt-6 max-w-lg font-display text-2xl leading-snug sm:text-3xl">
              {content["sell_hero_title"] || "Venda o seu imóvel com confiança."}
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-photo-foreground/90">
              {content["sell_hero_text"] ||
                "Uma estimativa rápida e a avaliação gratuita da equipa — com o cuidado de quem acompanha cada venda até ao fim."}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-12 bg-gold text-accent-foreground hover:bg-gold-soft">
                <a href="#avaliacao">
                  {content["sell_hero_button"] || "Começar a avaliação"}
                  <ArrowRight />
                </a>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-12 border-photo-foreground/60 bg-transparent text-photo-foreground hover:bg-photo-foreground hover:text-photo-overlay"
              >
                <a href="#porque-vender">Porquê vender connosco</a>
              </Button>
            </div>
          </div>
          {!content["hero_image"] && (
            <span className="absolute bottom-5 right-5 text-[10px] text-photo-foreground/80">Fotografia ilustrativa</span>
          )}
        </section>

        <WhySellWithUs
          kicker={content["sell_why_kicker"] || undefined}
          title={content["sell_why_title"] || undefined}
          text={content["sell_why_text"] || undefined}
        />

        <section id="avaliacao" className="scroll-mt-20 px-5 py-16 sm:px-8 sm:py-24">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-xs font-medium uppercase text-gold-deep">
              {content["sell_form_kicker"] || "Simulador"}
            </p>
            <h2 className="mt-4 text-3xl leading-tight sm:text-4xl">
              {content["sell_form_title"] || "Avaliação gratuita, passo a passo"}
            </h2>
            <p className="mt-5 text-sm leading-7 text-muted-foreground">
              {content["sell_form_text"] ||
                "Indique a tipologia, área, localização e estado do imóvel. Recebe uma estimativa indicativa e pode pedir a avaliação profissional da equipa."}
            </p>
          </div>
          <SellValuationWizard />
        </section>

        <section className="bg-primary px-5 py-14 text-primary-foreground sm:px-8 sm:py-20">
          <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2 md:items-center">
            <div>
              <p className="text-xs uppercase text-gold">Prefere falar directamente?</p>
              <h2 className="mt-4 text-3xl leading-tight sm:text-4xl">
                Sede na Guarda. Acompanhamos a venda do seu imóvel em todo o país.
              </h2>
            </div>
            <div className="space-y-5 md:justify-self-end">
              <a className="flex items-center gap-4 text-xl" href={tel}>
                <Phone className="size-5 text-gold" />
                {phone}
              </a>
              <a className="flex items-center gap-4 break-all text-sm" href={`mailto:${email}`}>
                <Mail className="size-5 shrink-0 text-gold" />
                {email}
              </a>
              <Button asChild variant="outline" className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground hover:text-primary">
                <a href={`mailto:${email}?subject=${encodeURIComponent("Avaliação gratuita do meu imóvel")}`}>
                  Escrever-nos
                  <ArrowRight />
                </a>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="px-5 py-8 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6">
          <BrandLockup className="flex items-center gap-3" />
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} {COMPANY_NAME}
          </p>
          <Button asChild variant="link" size="sm" className="text-muted-foreground">
            <Link to="/">
              Voltar ao início
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </footer>
    </div>
  );
}
