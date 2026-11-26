import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Bath, BedDouble, MapPin, Maximize } from "lucide-react";
import { Button } from "@/components/ui/button";
import exterior from "@/assets/casa-exterior.jpg.asset.json";
import livingRoom from "@/assets/sala-luminosa.jpg.asset.json";
import interior from "@/assets/interior-casa.jpg.asset.json";
import house from "@/assets/casa-jardim.jpg.asset.json";

export type ShowcaseProperty = {
  id: string;
  title: string;
  slug: string;
  reference: string;
  price: number;
  operation: string;
  rooms: string;
  bathrooms: number | null;
  area_util: number | null;
  council: string | null;
  description_pt: string | null;
  property_media: { url: string; is_primary: boolean }[];
};

const photos = [exterior.url, livingRoom.url, house.url, interior.url];
const price = (property: ShowcaseProperty) =>
  `${new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(property.price)}${property.operation === "arrendamento" ? " / mês" : ""}`;

function photoFor(property: ShowcaseProperty, index: number) {
  const real = property.property_media.filter((media) => !media.url.includes("picsum.photos"));
  const photo = (real.find((media) => media.is_primary) ?? real[0])?.url;
  return photo ?? photos[index % photos.length] ?? exterior.url;
}

export function PropertyShowcase({ properties, loading, failed, content = {} }: {
  content?: Record<string, string>;
  properties: ShowcaseProperty[];
  loading: boolean;
  failed: boolean;
  email: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? properties : properties.slice(0, 6);

  return (
    <section id="imoveis" className="scroll-mt-24 px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-medium uppercase text-gold-deep">{content["showcase_kicker"] || "Uma nova história começa aqui"}</p>
            <h2 className="mt-3 text-3xl sm:text-4xl">{content["showcase_title"] || "Casas que merecem a sua visita."}</h2>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">{content["showcase_text"] || "O espaço certo para viver, crescer e criar memórias."}</p>
        </div>
        {properties.some((p) => p.property_media.length === 0 || p.property_media.every((m) => m.url.includes("picsum.photos"))) && <p className="mt-5 text-xs text-muted-foreground">Alguns imóveis mostram fotografias ilustrativas</p>}
        {loading && <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3" aria-label="A carregar imóveis">{[0, 1, 2].map((item) => <div key={item} className="aspect-[4/3] animate-pulse rounded-md bg-muted" />)}</div>}
        {failed && <p className="py-12 text-muted-foreground">Não foi possível carregar os imóveis. Tente novamente dentro de instantes.</p>}
        {!loading && !failed && properties.length === 0 && <p className="py-12 text-muted-foreground">Estamos a preparar novas oportunidades. Fale connosco para encontrar a sua casa.</p>}
        <div className="mt-7 grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((property, index) => (
            <article key={property.id} className="group min-w-0">
              <Link to="/imoveis/$slug" params={{slug:property.slug}} aria-label={`Ver fotografias de ${property.title}`} className="relative block aspect-[4/3] overflow-hidden rounded-md bg-secondary">
                <img src={photoFor(property, index)} alt={property.title} className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" loading="lazy" />
                <span className="absolute left-4 top-4 rounded-sm bg-background/95 px-3 py-1.5 text-xs font-medium">{property.operation === "venda" ? "Venda" : "Arrendamento"}</span>
              </Link>
              <div className="pt-4">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin className="size-3.5" />{property.council ?? "Portugal"} · {property.reference}</p>
                <h3 className="mt-2 min-h-14 text-xl leading-snug"><Link to="/imoveis/$slug" params={{slug:property.slug}}>{property.title}</Link></h3>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5"><BedDouble className="size-4" />{property.rooms}</span>
                  {property.bathrooms !== null && <span className="flex items-center gap-1.5"><Bath className="size-4" />{property.bathrooms} WC</span>}
                  {property.area_util !== null && <span className="flex items-center gap-1.5"><Maximize className="size-3.5" />{property.area_util} m²</span>}
                </div>
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-4">
                  <p className="text-lg font-medium">{price(property)}</p>
                  <Button variant="ghost" size="icon" asChild><Link to="/imoveis/$slug" params={{slug:property.slug}} aria-label={`Ver ${property.title}`}><ArrowRight /></Link></Button>
                </div>
              </div>
            </article>
          ))}
        </div>
        {properties.length > 6 && <div className="mt-12 text-center"><Button variant="outline" size="lg" onClick={() => setExpanded(!expanded)}>{expanded ? "Mostrar menos" : "Ver todos os imóveis"}<ArrowRight /></Button></div>}
      </div>

    </section>
  );
}