import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bath,
  BedDouble,
  Maximize,
  Phone,
  Mail,
  FileDown,
  Box,
  Play,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { BrandLockup } from "@/components/brand/brand-mark";
import { getPublicProperty } from "@/lib/public-properties.functions";
import { MortgageSimulator } from "@/components/public/mortgage-simulator";
import { PropertyShare } from "@/components/public/property-share";
import { VisitRequestForm } from "@/components/public/visit-request-form";
import { PhotoLightbox } from "@/components/public/photo-lightbox";
import { FavoriteButton } from "@/components/public/favorite-button";
import { SiteFooter } from "@/components/public/site-footer";
import { openPropertyBrochure } from "@/lib/property-brochure";
import { realEstateListingJsonLd } from "@/lib/seo-schema";
import { tourEmbedUrl, videoEmbedUrl } from "@/lib/property-media-meta";
import exterior from "@/assets/casa-exterior.jpg.asset.json";
import interior from "@/assets/interior-casa.jpg.asset.json";
import living from "@/assets/sala-luminosa.jpg.asset.json";

export const Route = createFileRoute("/imoveis/$slug")({
  loader: async ({ params }) => {
    const result = await getPublicProperty({ data: { slug: params.slug } });
    if (!result.property) throw notFound();
    return result;
  },
  head: ({ loaderData }) => {
    const title = loaderData?.property?.title ?? "Imóvel indisponível";
    const description =
      loaderData?.property?.description_pt ?? "Conheça este imóvel com a Sérgio Silva Imobiliária.";
    return {
      meta: [
        { title: `${title} — Sérgio Silva Imobiliária` },
        { name: "description", content: description },
        { property: "og:title", content: `${title} — Sérgio Silva Imobiliária` },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  notFoundComponent: () => (
    <main className="mx-auto max-w-5xl px-6 py-20">
      <h1 className="text-3xl">Imóvel indisponível</h1>
      <Button asChild variant="link">
        <Link to="/">Voltar aos imóveis</Link>
      </Button>
    </main>
  ),
  component: PropertyPage,
});

function PropertyPage() {
  const { property: p, settings } = Route.useLoaderData();
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  if (!p) return null;

  const fallback = [exterior.url, interior.url, living.url];
  const isDemo = (u: string) => u.includes("picsum.photos");
  const media = [...p.property_media].sort(
    (a, b) =>
      Number(isDemo(a.url)) - Number(isDemo(b.url)) ||
      Number(b.is_primary) - Number(a.is_primary) ||
      a.sort_order - b.sort_order,
  );
  const photos = media.map((m, i) => ({
    url: m.url.includes("picsum.photos") ? (fallback[i % fallback.length] ?? exterior.url) : m.url,
    caption: m.caption,
  }));
  const photo = photos[active];
  const email = settings?.email ?? "sergiojcsilva@hotmail.com";
  const phone = settings?.phone ?? "927 996 520";
  const sharePath = `/imoveis/${p.slug}`;
  const video = videoEmbedUrl(p.mediaMeta?.video_url ?? "");
  const tour = tourEmbedUrl(p.mediaMeta?.tour_url ?? "");
  const listingLd = realEstateListingJsonLd({
    url: typeof window !== "undefined" ? window.location.href : sharePath,
    title: p.title,
    description: p.description_pt,
    price: p.price,
    operation: p.operation,
    rooms: p.rooms,
    bathrooms: p.bathrooms,
    areaUtil: p.area_util,
    propertyType: p.property_type,
    council: p.council,
    district: p.district,
    image: photos[0]?.url ?? null,
    reference: p.reference,
  });

  function downloadPdf() {
    if (!p) return;
    try {
      openPropertyBrochure(
        {
          title: p.title,
          reference: p.reference,
          price: p.price,
          operation: p.operation,
          rooms: p.rooms,
          bathrooms: p.bathrooms,
          area_util: p.area_util,
          area_bruta: p.area_bruta,
          year: p.year,
          energy_certificate: p.energy_certificate,
          property_type: p.property_type,
          zone: p.zone,
          council: p.council,
          district: p.district,
          description_pt: p.description_pt,
          features: p.features,
          photos,
        },
        { phone, email },
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível abrir a ficha.");
    }
  }

  return (
    <div className="bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listingLd) }} />
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <Link to="/">
            <BrandLockup className="flex items-center gap-3" />
          </Link>
          <div className="flex items-center gap-2">
            <FavoriteButton id={p.id} />
            <Button variant="outline" asChild>
              <Link to="/">
                <ArrowLeft />
                Voltar aos imóveis
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10">
        <p className="text-sm text-muted-foreground">
          {p.council} · {p.district} · {p.reference}
        </p>
        <h1 className="mt-3 text-3xl sm:text-4xl">{p.title}</h1>

        <div className="mt-7 grid gap-9 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0">
            <div className="relative aspect-[16/10] overflow-hidden rounded-md bg-secondary">
              {photo && (
                <button type="button" className="size-full" onClick={() => setOpen(true)} aria-label="Abrir galeria">
                  <img src={photo.url} alt={photo.caption ?? p.title} className="h-full w-full object-cover" />
                </button>
              )}
              <Button
                className="absolute bottom-4 right-4"
                variant="secondary"
                disabled={photos.length === 0}
                onClick={() => setOpen(true)}
              >
                Ver todas as fotografias ({photos.length})
                <Maximize />
              </Button>
            </div>
            <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
              {photos.map((m, i) => (
                <Button
                  key={i}
                  variant="ghost"
                  className={`h-20 w-28 shrink-0 overflow-hidden p-0 ${i === active ? "ring-2 ring-gold" : ""}`}
                  onClick={() => setActive(i)}
                  aria-label={`Fotografia ${i + 1}`}
                >
                  <img src={m.url} alt={m.caption ?? `Fotografia ${i + 1}`} className="h-full w-full object-cover" />
                </Button>
              ))}
            </div>
            {media.some((m) => m.url.includes("picsum.photos")) && (
              <p className="mt-3 text-xs text-muted-foreground">Imóvel de demonstração · Fotografias ilustrativas</p>
            )}

            <div className="my-8 flex flex-wrap gap-7 border-y border-border py-5 text-sm">
              <span className="flex gap-2">
                <BedDouble size={18} />
                {p.rooms}
              </span>
              <span className="flex gap-2">
                <Bath size={18} />
                {p.bathrooms ?? "—"} WC
              </span>
              <span className="flex gap-2">
                <Maximize size={18} />
                {p.area_util ?? "—"} m² úteis
              </span>
            </div>

            <h2 className="text-2xl">Sobre este imóvel</h2>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">{p.description_pt}</p>

            {(video || tour) && (
              <div className="mt-9 space-y-6">
                <h2 className="text-2xl">Multimédia</h2>
                {video && (
                  <div>
                    <p className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
                      <Play className="size-4 text-gold-deep" />
                      Vídeo
                    </p>
                    <div className="aspect-video overflow-hidden rounded-md border border-border bg-secondary">
                      <iframe
                        title={`Vídeo · ${p.title}`}
                        src={video}
                        className="size-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  </div>
                )}
                {tour && (
                  <div>
                    <p className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
                      <Box className="size-4 text-gold-deep" />
                      Visita virtual
                    </p>
                    <div className="aspect-video overflow-hidden rounded-md border border-border bg-secondary">
                      <iframe title={`Visita virtual · ${p.title}`} src={tour} className="size-full" allowFullScreen />
                    </div>
                  </div>
                )}
              </div>
            )}

            <h2 className="mt-9 text-2xl">Características</h2>
            <dl className="mt-4 grid grid-cols-2 gap-5 text-sm">
              {[
                ["Tipo", p.property_type],
                ["Operação", p.operation],
                ["Área bruta", p.area_bruta ? `${p.area_bruta} m²` : "Não indicada"],
                ["Ano", p.year ?? "Não indicado"],
                ["Certificado energético", p.energy_certificate ?? "Não indicado"],
                ["Localização", [p.zone, p.council].filter(Boolean).join(", ")],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="mt-1 capitalize">{value}</dd>
                </div>
              ))}
            </dl>
            {Array.isArray(p.features) && (
              <ul className="mt-6 grid grid-cols-2 gap-3 text-sm">
                {p.features
                  .filter((f) => typeof f === "string")
                  .map((f, i) => (
                    <li key={i}>✓ {String(f)}</li>
                  ))}
              </ul>
            )}

            <VisitRequestForm propertyId={p.id} propertyTitle={p.title} propertyReference={p.reference} />
            <MortgageSimulator price={p.price} operation={p.operation} />
          </div>

          <aside className="h-fit rounded-md border border-border bg-card p-7 lg:sticky lg:top-7">
            <p className="text-xs uppercase text-gold-deep">{p.operation === "venda" ? "À venda" : "Arrendamento"}</p>
            <p className="mt-3 text-3xl">
              {new Intl.NumberFormat("pt-PT", {
                style: "currency",
                currency: "EUR",
                maximumFractionDigits: 0,
              }).format(p.price)}
            </p>
            <p className="mt-6 text-sm text-muted-foreground">{p.team_members?.name ?? "Sérgio Silva Imobiliária"}</p>
            <Button asChild className="mt-5 w-full">
              <a href={`mailto:${email}?subject=${encodeURIComponent(`Informações ${p.reference}`)}`}>
                <Mail />
                Pedir informações
              </a>
            </Button>
            <Button variant="outline" asChild className="mt-3 w-full">
              <a href={`tel:+351${phone.replace(/\D/g, "").replace(/^351/, "")}`}>
                <Phone />
                {phone}
              </a>
            </Button>
            <Button type="button" variant="outline" className="mt-3 w-full" onClick={downloadPdf}>
              <FileDown />
              Descarregar ficha em PDF
            </Button>
            <Button variant="link" asChild className="mt-3 w-full">
              <a href="#pedido-visita">
                Marcar uma visita
                <ArrowRight />
              </a>
            </Button>
            <PropertyShare title={p.title} reference={p.reference} path={sharePath} />
          </aside>
        </div>
      </main>

      <SiteFooter />

      <PhotoLightbox
        open={open}
        onOpenChange={setOpen}
        photos={photos}
        active={active}
        onActive={setActive}
        title={p.title}
      />
    </div>
  );
}
