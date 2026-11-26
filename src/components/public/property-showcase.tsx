import { useState } from "react";
import { ArrowRight, Bath, BedDouble, MapPin, Maximize } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import exterior from "@/assets/casa-exterior.jpg.asset.json";
import livingRoom from "@/assets/sala-luminosa.jpg.asset.json";
import interior from "@/assets/interior-casa.jpg.asset.json";
import house from "@/assets/casa-jardim.jpg.asset.json";

export type ShowcaseProperty = {
  id: string;
  title: string;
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
  const photo = property.property_media.find((media) => media.is_primary)?.url;
  return photo && !photo.includes("picsum.photos") ? photo : photos[index % photos.length] ?? exterior.url;
}

export function PropertyShowcase({ properties, loading, failed, email }: {
  properties: ShowcaseProperty[];
  loading: boolean;
  failed: boolean;
  email: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState<ShowcaseProperty | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState(exterior.url);
  const visible = expanded ? properties : properties.slice(0, 6);

  return (
    <section id="imoveis" className="scroll-mt-24 px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-medium uppercase text-gold-deep">Uma nova história começa aqui</p>
            <h2 className="mt-3 text-3xl sm:text-4xl">Casas que merecem a sua visita.</h2>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">O espaço certo para viver, crescer e criar memórias.</p>
        </div>
        <p className="mt-5 text-xs text-muted-foreground">Imóveis de demonstração · Fotografias ilustrativas</p>
        {loading && <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3" aria-label="A carregar imóveis">{[0, 1, 2].map((item) => <div key={item} className="aspect-[4/3] animate-pulse rounded-md bg-muted" />)}</div>}
        {failed && <p className="py-12 text-muted-foreground">Não foi possível carregar os imóveis. Tente novamente dentro de instantes.</p>}
        {!loading && !failed && properties.length === 0 && <p className="py-12 text-muted-foreground">Estamos a preparar novas oportunidades. Fale connosco para encontrar a sua casa.</p>}
        <div className="mt-7 grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((property, index) => (
            <article key={property.id} className="group min-w-0">
              <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-secondary">
                <img src={photoFor(property, index)} alt={`Fotografia ilustrativa — ${property.title}`} className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" loading="lazy" />
                <span className="absolute left-4 top-4 rounded-sm bg-background/95 px-3 py-1.5 text-xs font-medium">{property.operation === "venda" ? "Venda" : "Arrendamento"}</span>
              </div>
              <div className="pt-4">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin className="size-3.5" />{property.council ?? "Portugal"} · {property.reference}</p>
                <h3 className="mt-2 min-h-14 text-xl leading-snug">{property.title}</h3>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5"><BedDouble className="size-4" />{property.rooms}</span>
                  {property.bathrooms !== null && <span className="flex items-center gap-1.5"><Bath className="size-4" />{property.bathrooms} WC</span>}
                  {property.area_util !== null && <span className="flex items-center gap-1.5"><Maximize className="size-3.5" />{property.area_util} m²</span>}
                </div>
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-4">
                  <p className="text-lg font-medium">{price(property)}</p>
                  <Button variant="ghost" size="icon" aria-label={`Ver ${property.title}`} title="Ver imóvel" onClick={() => { setSelected(property); setSelectedPhoto(photoFor(property, index)); }}><ArrowRight /></Button>
                </div>
              </div>
            </article>
          ))}
        </div>
        {properties.length > 6 && <div className="mt-12 text-center"><Button variant="outline" size="lg" onClick={() => setExpanded(!expanded)}>{expanded ? "Mostrar menos" : "Ver todos os imóveis"}<ArrowRight /></Button></div>}
      </div>
      <Dialog open={selected !== null} onOpenChange={(open) => { if (!open) setSelected(null); }}>
        <DialogContent className="max-h-[90svh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-md p-5 sm:p-7">
          {selected && <>
            <DialogTitle className="pr-6 text-2xl leading-snug">{selected.title}</DialogTitle>
            <DialogDescription>{selected.council} · {selected.reference} · Imóvel de demonstração</DialogDescription>
            <img src={selectedPhoto} alt="Fotografia ilustrativa do imóvel" className="aspect-[16/10] w-full rounded-md object-cover" />
            <p className="text-xs text-muted-foreground">Fotografia ilustrativa</p>
            <p className="text-2xl font-medium">{price(selected)}</p>
            <p className="text-sm leading-relaxed text-muted-foreground">{selected.description_pt}</p>
            <Button size="lg" asChild><a href={`mailto:${email}?subject=${encodeURIComponent(`Pedido de informações: ${selected.reference}`)}`}>Pedir informações<ArrowRight /></a></Button>
          </>}
        </DialogContent>
      </Dialog>
    </section>
  );
}