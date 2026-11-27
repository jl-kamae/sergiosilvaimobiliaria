import { createFileRoute, Link, useHydrated, useNavigate } from "@tanstack/react-router";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { z } from "zod";
import { emptyFilters, type PropertyFilters } from "@/lib/property-filters";
import type { AmenityId } from "@/lib/property-amenities";
import { amenityFilters } from "@/lib/property-amenities";
import { useQuery, queryOptions } from "@tanstack/react-query";
import { ArrowDown, ArrowRight, HeartHandshake, KeyRound, Mail, MapPin, Menu, Phone, ShieldCheck, X } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { BrandLockup } from "@/components/brand/brand-mark";
import { Button } from "@/components/ui/button";
import { PropertyShowcase } from "@/components/public/property-showcase";
import { BuyerAlert } from "@/components/public/buyer-alert";
import { TestimonialsSection } from "@/components/public/testimonials-section";
import { SiteFooter } from "@/components/public/site-footer";
import { LocaleSwitcher } from "@/components/public/locale-switcher";
import { useLocale } from "@/components/public/locale-provider";
import { localizedCms } from "@/lib/i18n-messages";
import { extractI18n } from "@/lib/property-i18n";
import { realEstateAgentJsonLd } from "@/lib/seo-schema";
import hero from "@/assets/casa-jardim.jpg.asset.json";
import interior from "@/assets/interior-casa.jpg.asset.json";

const amenityIds = amenityFilters.map((a) => a.id) as [AmenityId, ...AmenityId[]];
const searchSchema = z.object({
  operacao: fallback(z.string(), "").default(""),
  tipo: fallback(z.string(), "").default(""),
  concelho: fallback(z.string(), "").default(""),
  tipologia: fallback(z.string(), "").default(""),
  precoMax: fallback(z.number(), 0).default(0),
  vista: fallback(z.string(), "lista").default("lista"),
  areaMin: fallback(z.number(), 0).default(0),
  areaMax: fallback(z.number(), 0).default(0),
  wcMin: fallback(z.number(), 0).default(0),
  energia: fallback(z.string(), "").default(""),
  amenities: fallback(z.string(), "").default(""),
  soFavoritos: fallback(z.boolean(), false).default(false),
});

type HomeSearch = { operacao: string; tipo: string; concelho: string; tipologia: string; precoMax: number; vista: string; areaMin: number; areaMax: number; wcMin: number; energia: string; amenities: string; soFavoritos: boolean };
function searchToFilters(search: HomeSearch): PropertyFilters {
  const amenities = search.amenities
    .split(",")
    .map((x) => x.trim())
    .filter((x): x is AmenityId => amenityIds.includes(x as AmenityId));
  return {
    ...emptyFilters,
    operacao: search.operacao,
    tipo: search.tipo,
    concelho: search.concelho,
    tipologia: search.tipologia,
    precoMax: search.precoMax,
    vista: search.vista,
    areaMin: search.areaMin,
    areaMax: search.areaMax,
    wcMin: search.wcMin,
    energia: search.energia,
    amenities,
    soFavoritos: search.soFavoritos,
  };
}

export const Route = createFileRoute("/")({
  validateSearch: zodValidator(searchSchema),
  head: () => ({
    meta: [
      { title: "Sérgio Silva Imobiliária — A sua próxima casa, em todo o país" },
      { name: "description", content: "Encontre o espaço para a sua próxima história com a Sérgio Silva Imobiliária. Compra, venda e arrendamento em todo o país, com sede na Guarda e acompanhamento próximo." },
      { property: "og:title", content: "Sérgio Silva Imobiliária — A sua próxima casa" },
      { property: "og:description", content: "Casas, novos começos e um acompanhamento próximo. Conheça os imóveis e fale com a Sérgio Silva Imobiliária — sede na Guarda, em todo o país." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PublicHomePage,
});

const publicSnapshotOptions = queryOptions({
  queryKey: ["public", "home-showcase"],
  queryFn: async () => {
    const [properties, settings] = await Promise.all([
      supabase.from("properties").select("id, slug, title, reference, price, operation, rooms, bathrooms, area_util, energy_certificate, features, council, description_pt, property_type, approx_latitude, approx_longitude, property_media(url, is_primary)").eq("status", "publicado").order("updated_at", { ascending: false }),
      supabase.from("site_settings").select("phone, email, address, company_name, socials, public_content").eq("id", 1).maybeSingle(),
    ]);
    if (properties.error) throw properties.error;
    if (settings.error) throw settings.error;
    const { publicFeatures } = await import("@/lib/property-ops");
    return {
      properties: (properties.data ?? []).map((row) => ({
        ...row,
        i18n: extractI18n(row.features),
        features: publicFeatures(row.features),
      })),
      settings: settings.data,
    };
  },
});

function PublicHomePage() {
  const { locale, t } = useLocale();
  const hydrated = useHydrated();
  const { data, isPending, isError } = useQuery({ ...publicSnapshotOptions, enabled: hydrated });
  const [menuOpen, setMenuOpen] = useState(false);
  const search = Route.useSearch();
  const filters = searchToFilters(search as HomeSearch);
  const navigate = useNavigate({ from: "/" });
  const onFilters = (f: Partial<PropertyFilters>) =>
    void navigate({
      search: (prev) => {
        const next = { ...searchToFilters(prev as HomeSearch), ...f };
        return {
          operacao: next.operacao,
          tipo: next.tipo,
          concelho: next.concelho,
          tipologia: next.tipologia,
          precoMax: next.precoMax,
          vista: next.vista,
          areaMin: next.areaMin,
          areaMax: next.areaMax,
          wcMin: next.wcMin,
          energia: next.energia,
          amenities: next.amenities.join(","),
          soFavoritos: next.soFavoritos,
        };
      },
      replace: true,
      resetScroll: false,
    });
  const settings = data?.settings;
  const email = settings?.email ?? "sergiojcsilva@hotmail.com";
  const phone = settings?.phone ?? "927 996 520";
  const address = settings?.address ?? "Av. Cidade de Safed, 6300-537 Guarda";
  const raw = (settings?.public_content ?? {}) as Record<string, unknown>;
  const content = Object.fromEntries(Object.entries(raw).filter(([, v]) => typeof v === "string")) as Record<string, string>;
  const hidden = (k: string) => raw[k] === true;
  const socials = (settings?.socials ?? {}) as Record<string, string>;
  const agentLd = realEstateAgentJsonLd({
    name: settings?.company_name ?? "Sérgio Silva Imobiliária",
    phone,
    email,
    address,
    url: typeof window !== "undefined" ? window.location.origin : "https://sergiosilvaimobiliaria.pt",
  });

  return (
    <div className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(agentLd) }} />
      <header className="relative z-20 border-b border-border bg-background">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <a href="#inicio" aria-label={t("nav.homeAria")}><BrandLockup className="flex items-center gap-3" /></a>
          <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
            <Button variant="link" asChild className="px-0 text-sm"><a href="#imoveis">{t("nav.properties")}</a></Button>
            <Button variant="link" asChild className="px-0 text-sm"><Link to="/vender">{t("nav.sell")}</Link></Button>
            {!hidden("hide_about") && <Button variant="link" asChild className="px-0 text-sm"><a href="#sobre">{t("nav.about")}</a></Button>}
            <Button variant="link" asChild className="px-0 text-sm"><a href="#contactos">{t("nav.contact")}</a></Button>
          </nav>
          <div className="flex items-center gap-2">
            <LocaleSwitcher className="hidden sm:inline-flex" />
            <Button asChild variant="outline" className="hidden sm:inline-flex"><a href={`tel:+351${phone.replace(/\D/g, "").replace(/^351/, "")}`}><Phone />{phone}</a></Button>
            <Button variant="ghost" size="icon" className="md:hidden" aria-label={menuOpen ? t("nav.closeMenu") : t("nav.openMenu")} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</Button>
          </div>
        </div>
        {menuOpen && (
          <nav aria-label="Mobile" className="absolute inset-x-0 top-20 flex flex-col border-b border-border bg-background p-5 shadow-soft">
            <div className="mb-3"><LocaleSwitcher /></div>
            {[
              { label: t("nav.properties"), href: "#imoveis" },
              { label: t("nav.sell"), href: "/vender" },
              ...(!hidden("hide_about") ? [{ label: t("nav.about"), href: "#sobre" }] : []),
              { label: t("nav.contact"), href: "#contactos" },
            ].map((item) => (
              <Button key={item.label} variant="ghost" asChild className="justify-start">
                <a href={item.href} onClick={() => setMenuOpen(false)}>
                  {item.label}
                </a>
              </Button>
            ))}
          </nav>
        )}
      </header>
      <main>
        <section id="inicio" className="public-hero relative isolate flex items-center overflow-hidden bg-photo-overlay text-photo-foreground">
          <img src={content["hero_image"] ? `/api/public/site-image/hero?v=${encodeURIComponent(content["hero_image"])}` : hero.url} alt="Moradia contemporânea com piscina e espaços luminosos — fotografia ilustrativa" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" fetchPriority="high" />
          <div className="absolute inset-0 -z-10 bg-photo-overlay/45" />
          <div className="public-enter mx-auto w-full max-w-6xl px-5 pb-16 sm:px-8">
            <p className="flex items-center gap-2 text-sm font-medium"><span className="h-px w-8 bg-gold" />{localizedCms(locale, content, "hero_kicker", "hero.kicker")}</p>
            <h1 className="mt-6 max-w-xl text-4xl leading-[1.12] sm:text-6xl">Sérgio Silva<br /><span className="text-gold">Imobiliária</span></h1>
            <p className="mt-6 max-w-lg font-display text-2xl leading-snug sm:text-3xl">{localizedCms(locale, content, "hero_title", "hero.title")}</p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-photo-foreground/90">{localizedCms(locale, content, "hero_text", "hero.text")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-12 bg-gold text-accent-foreground hover:bg-gold-soft"><a href="#imoveis">{localizedCms(locale, content, "hero_button", "hero.button")}<ArrowRight /></a></Button>
              <Button asChild variant="outline" size="lg" className="h-12 border-photo-foreground/60 bg-transparent text-photo-foreground hover:bg-photo-foreground hover:text-photo-overlay"><Link to="/vender">{t("cta.freeValuation")}</Link></Button>
            </div>
          </div>
          <a href="#imoveis" aria-label={t("nav.discoverProperties")} className="absolute bottom-6 left-1/2 -translate-x-1/2"><ArrowDown className="size-5" /></a>
          {!content["hero_image"] && <span className="absolute bottom-5 right-5 text-[10px] text-photo-foreground/80">{t("showcase.illustrative")}</span>}
        </section>
        {!hidden("hide_values") && <section className="border-b border-border bg-paper px-5 py-6 sm:px-8">
          <div className="mx-auto grid max-w-6xl gap-5 sm:grid-cols-3">
            {[
              { icon: HeartHandshake, title: localizedCms(locale, content, "value1_title", "value1.title"), text: localizedCms(locale, content, "value1_text", "value1.text") },
              { icon: KeyRound, title: localizedCms(locale, content, "value2_title", "value2.title"), text: localizedCms(locale, content, "value2_text", "value2.text") },
              { icon: ShieldCheck, title: localizedCms(locale, content, "value3_title", "value3.title"), text: localizedCms(locale, content, "value3_text", "value3.text") },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex items-center gap-4">
                <Icon className="size-7 shrink-0 text-gold-deep" strokeWidth={1.4} />
                <div>
                  <p className="text-sm font-medium">{title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>}
        <PropertyShowcase properties={data?.properties ?? []} loading={isPending} failed={isError} email={email} content={content} filters={filters} onFilters={onFilters} />
        {!hidden("hide_buyer_alert") && <BuyerAlert />}
        <TestimonialsSection
          showTestimonials={!hidden("hide_testimonials")}
          showSold={!hidden("hide_sold")}
        />
        {!hidden("hide_quote") && <section className="border-y border-border bg-secondary px-5 py-16 text-center sm:px-8 sm:py-20">
          <div className="mx-auto max-w-3xl">
            <span className="font-display text-5xl leading-none text-gold-deep">“</span>
            <p className="mt-3 font-display text-3xl leading-snug sm:text-4xl">{localizedCms(locale, content, "quote", "quote.text")}</p>
            <p className="mt-6 text-xs uppercase text-muted-foreground">{localizedCms(locale, content, "quote_caption", "quote.caption")}</p>
          </div>
        </section>}
        {!hidden("hide_about") && <section id="sobre" className="scroll-mt-20 px-5 py-16 sm:px-8 sm:py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2 md:gap-16">
            <img src={content["about_image"] ? `/api/public/site-image/about?v=${encodeURIComponent(content["about_image"])}` : interior.url} alt="" className="aspect-[5/4] w-full rounded-md object-cover" loading="lazy" />
            <div>
              <p className="text-xs font-medium uppercase text-gold-deep">Sérgio Silva Imobiliária</p>
              <h2 className="mt-4 text-3xl leading-tight sm:text-4xl">{localizedCms(locale, content, "about_title", "about.title")}</h2>
              <p className="mt-6 text-sm leading-7 text-muted-foreground">{localizedCms(locale, content, "about_text", "about.text")}</p>
              <p className="mt-4 text-sm leading-7 text-muted-foreground">{localizedCms(locale, content, "about_text_2", "about.text2")}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button asChild variant="outline" size="lg"><Link to="/vender">{t("cta.sellProperty")}<ArrowRight /></Link></Button>
                <Button asChild variant="ghost" size="lg"><a href={`mailto:${email}`}>{t("cta.letsTalk")}</a></Button>
              </div>
            </div>
          </div>
        </section>}
        <section id="contactos" className="scroll-mt-20 bg-primary px-5 py-14 text-primary-foreground sm:px-8 sm:py-20">
          <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2">
            <div>
              <p className="text-xs uppercase text-gold">{localizedCms(locale, content, "contact_kicker", "contact.kicker")}</p>
              <h2 className="mt-4 text-3xl leading-tight sm:text-4xl">{localizedCms(locale, content, "contact_title", "contact.title")}</h2>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-primary-foreground/75">{localizedCms(locale, content, "contact_text", "contact.text")}</p>
              <Button asChild variant="outline" size="lg" className="mt-7 border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground hover:text-primary">
                <Link to="/vender">{t("cta.freeValuation")}<ArrowRight /></Link>
              </Button>
            </div>
            <div className="space-y-6 md:pt-5">
              <a className="flex items-center gap-4 text-xl" href={`tel:+351${phone.replace(/\D/g, "").replace(/^351/, "")}`}><Phone className="size-5 text-gold" />{phone}</a>
              <a className="flex items-center gap-4 break-all text-sm" href={`mailto:${email}`}><Mail className="size-5 shrink-0 text-gold" />{email}</a>
              <a className="flex items-center gap-4 text-sm leading-relaxed underline-offset-4 hover:underline" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`} target="_blank" rel="noreferrer"><MapPin className="size-5 shrink-0 text-gold" />{address}</a>
              <div className="flex flex-wrap gap-5 pt-3 text-sm">{Object.entries(socials).filter(([, url]) => typeof url === "string" && url.length > 0).map(([network, url]) => <a key={network} className="capitalize underline-offset-4 hover:underline" href={url} target="_blank" rel="noreferrer">{network}</a>)}</div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
