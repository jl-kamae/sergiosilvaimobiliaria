import { lazy, Suspense, useEffect, useState } from "react";
import { ClientOnly, Link } from "@tanstack/react-router";
import { List, Map as MapIcon, SlidersHorizontal, ArrowRight, Bath, BedDouble, MapPin, Maximize } from "lucide-react";
import { filterProperties, emptyFilters, amenityFilters, type PropertyFilters } from "@/lib/property-filters";
import type { AmenityId } from "@/lib/property-amenities";
import { readFavorites } from "@/lib/favorites";
import { FavoriteButton } from "@/components/public/favorite-button";
import { Button } from "@/components/ui/button";
import exterior from "@/assets/casa-exterior.jpg.asset.json";
import livingRoom from "@/assets/sala-luminosa.jpg.asset.json";
import interior from "@/assets/interior-casa.jpg.asset.json";
import house from "@/assets/casa-jardim.jpg.asset.json";

const PropertyMap = lazy(() => import("./property-map"));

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
  energy_certificate?: string | null;
  features?: unknown;
  council: string | null;
  description_pt: string | null;
  property_media: { url: string; is_primary: boolean }[];
  property_type: string;
  approx_latitude: number | null;
  approx_longitude: number | null;
};

const sel = "h-11 w-full rounded-md border border-input bg-background px-3 text-sm";
const photos = [exterior.url, livingRoom.url, house.url, interior.url];

const price = (property: ShowcaseProperty) =>
  `${new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(property.price)}${property.operation === "arrendamento" ? " / mês" : ""}`;

function photoFor(property: ShowcaseProperty, index: number) {
  const real = property.property_media.filter((media) => !media.url.includes("picsum.photos"));
  const photo = (real.find((media) => media.is_primary) ?? real[0])?.url;
  return photo ?? photos[index % photos.length] ?? exterior.url;
}

export function PropertyShowcase({
  properties: all,
  loading,
  failed,
  content = {},
  filters = emptyFilters,
  onFilters,
}: {
  content?: Record<string, string>;
  filters?: PropertyFilters;
  onFilters?: (f: Partial<PropertyFilters>) => void;
  properties: ShowcaseProperty[];
  loading: boolean;
  failed: boolean;
  email: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setFavoriteIds(readFavorites());
    sync();
    window.addEventListener("ssi-favorites", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("ssi-favorites", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const properties = filterProperties(all, filters, favoriteIds);
  const councils = [...new Set(all.map((p) => p.council).filter((c): c is string => !!c))].sort();
  const types = [...new Set(all.map((p) => p.property_type))].sort();
  const energies = [
    ...new Set(all.map((p) => p.energy_certificate).filter((e): e is string => !!e && e.trim().length > 0)),
  ].sort();
  const active =
    filters.operacao ||
    filters.tipo ||
    filters.concelho ||
    filters.tipologia ||
    filters.precoMax ||
    filters.areaMin ||
    filters.areaMax ||
    filters.wcMin ||
    filters.energia ||
    filters.amenities.length > 0 ||
    filters.soFavoritos;
  const set = (f: Partial<PropertyFilters>) => onFilters?.(f);
  const visible = expanded ? properties : properties.slice(0, 6);

  function toggleAmenity(id: AmenityId) {
    const has = filters.amenities.includes(id);
    set({ amenities: has ? filters.amenities.filter((a) => a !== id) : [...filters.amenities, id] });
  }

  return (
    <section id="imoveis" className="scroll-mt-24 px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-medium uppercase text-gold-deep">
              {content["showcase_kicker"] || "Uma nova história começa aqui"}
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl">
              {content["showcase_title"] || "Casas que merecem a sua visita."}
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            {content["showcase_text"] || "O espaço certo para viver, crescer e criar memórias."}
          </p>
        </div>
        {properties.some(
          (p) => p.property_media.length === 0 || p.property_media.every((m) => m.url.includes("picsum.photos")),
        ) && <p className="mt-5 text-xs text-muted-foreground">Alguns imóveis mostram fotografias ilustrativas</p>}

        <div className="mt-7 rounded-md border border-border bg-card p-4" role="search" aria-label="Filtrar imóveis">
          <p className="mb-3 flex items-center gap-2 text-sm font-medium">
            <SlidersHorizontal className="size-4 text-gold-deep" />
            Encontre o imóvel certo
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <select
              aria-label="Comprar ou arrendar"
              className={sel}
              value={filters.operacao}
              onChange={(e) => set({ operacao: e.target.value })}
            >
              <option value="">Comprar ou arrendar</option>
              <option value="venda">Comprar</option>
              <option value="arrendamento">Arrendar</option>
            </select>
            <select aria-label="Tipo de imóvel" className={sel} value={filters.tipo} onChange={(e) => set({ tipo: e.target.value })}>
              <option value="">Todos os tipos</option>
              {types.map((t) => (
                <option key={t} value={t} className="capitalize">
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </option>
              ))}
            </select>
            <select
              aria-label="Concelho"
              className={sel}
              value={filters.concelho}
              onChange={(e) => set({ concelho: e.target.value })}
            >
              <option value="">Todos os concelhos</option>
              {councils.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              aria-label="Tipologia"
              className={sel}
              value={filters.tipologia}
              onChange={(e) => set({ tipologia: e.target.value })}
            >
              <option value="">Qualquer tipologia</option>
              {["T0", "T1", "T2", "T3", "T4+"].map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <select
              aria-label="Preço máximo"
              className={sel}
              value={String(filters.precoMax)}
              onChange={(e) => set({ precoMax: Number(e.target.value) })}
            >
              <option value="0">Qualquer preço</option>
              {[1000, 150000, 250000, 400000, 600000, 1000000].map((v) => (
                <option key={v} value={v}>
                  Até {v.toLocaleString("pt-PT")} €{v === 1000 ? " / mês" : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="text-xs text-muted-foreground">
              Área útil mín. (m²)
              <input
                type="number"
                min={0}
                className={`${sel} mt-1`}
                value={filters.areaMin || ""}
                placeholder="Ex.: 80"
                onChange={(e) => set({ areaMin: Number(e.target.value) || 0 })}
              />
            </label>
            <label className="text-xs text-muted-foreground">
              Área útil máx. (m²)
              <input
                type="number"
                min={0}
                className={`${sel} mt-1`}
                value={filters.areaMax || ""}
                placeholder="Ex.: 200"
                onChange={(e) => set({ areaMax: Number(e.target.value) || 0 })}
              />
            </label>
            <select aria-label="Casas de banho" className={sel} value={String(filters.wcMin)} onChange={(e) => set({ wcMin: Number(e.target.value) })}>
              <option value="0">Qualquer nº de WC</option>
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n}+ casas de banho
                </option>
              ))}
            </select>
            <select
              aria-label="Certificado energético"
              className={sel}
              value={filters.energia}
              onChange={(e) => set({ energia: e.target.value })}
            >
              <option value="">Qualquer certificado</option>
              {(energies.length ? energies : ["A+", "A", "B", "B-", "C", "D", "E", "F"]).map((e) => (
                <option key={e} value={e}>
                  Classe {e}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {amenityFilters.map((amenity) => {
              const on = filters.amenities.includes(amenity.id);
              return (
                <button
                  key={amenity.id}
                  type="button"
                  onClick={() => toggleAmenity(amenity.id)}
                  className={`rounded-md border px-3 py-1.5 text-xs transition-colors ${
                    on ? "border-gold bg-gold-soft text-foreground" : "border-border bg-background text-muted-foreground"
                  }`}
                >
                  {amenity.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => set({ soFavoritos: !filters.soFavoritos })}
              className={`rounded-md border px-3 py-1.5 text-xs transition-colors ${
                filters.soFavoritos
                  ? "border-gold bg-gold-soft text-foreground"
                  : "border-border bg-background text-muted-foreground"
              }`}
            >
              Só favoritos ({favoriteIds.length})
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {properties.length} {properties.length === 1 ? "imóvel encontrado" : "imóveis encontrados"}
              {active ? (
                <>
                  {" "}
                  ·{" "}
                  <button
                    type="button"
                    className="underline underline-offset-4"
                    onClick={() => set({ ...emptyFilters, vista: filters.vista })}
                  >
                    Limpar filtros
                  </button>
                </>
              ) : null}
            </p>
            <div className="inline-flex rounded-md border border-border p-1">
              <Button size="sm" variant={filters.vista === "mapa" ? "ghost" : "default"} onClick={() => set({ vista: "lista" })}>
                <List />
                Lista
              </Button>
              <Button size="sm" variant={filters.vista === "mapa" ? "default" : "ghost"} onClick={() => set({ vista: "mapa" })}>
                <MapIcon />
                Mapa
              </Button>
            </div>
          </div>
        </div>

        {filters.vista === "mapa" && (
          <div className="mt-7">
            <ClientOnly fallback={<div className="h-[520px] animate-pulse rounded-md bg-muted" />}>
              <Suspense fallback={<div className="h-[520px] animate-pulse rounded-md bg-muted" />}>
                <PropertyMap properties={properties} />
              </Suspense>
            </ClientOnly>
            <p className="mt-2 text-xs text-muted-foreground">As localizações no mapa são aproximadas.</p>
          </div>
        )}
        {loading && (
          <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3" aria-label="A carregar imóveis">
            {[0, 1, 2].map((item) => (
              <div key={item} className="aspect-[4/3] animate-pulse rounded-md bg-muted" />
            ))}
          </div>
        )}
        {failed && (
          <p className="py-12 text-muted-foreground">
            Não foi possível carregar os imóveis. Tente novamente dentro de instantes.
          </p>
        )}
        {!loading && !failed && properties.length === 0 && (
          <div className="py-12">
            <p className="text-muted-foreground">
              {all.length
                ? "Nenhum imóvel corresponde a estes filtros. Experimente alargar a pesquisa."
                : "Estamos a preparar novas oportunidades. Fale connosco para encontrar a sua casa."}
            </p>
            <Button asChild variant="outline" className="mt-5">
              <a href="#alerta-imovel">
                Criar alerta do que procura
                <ArrowRight />
              </a>
            </Button>
          </div>
        )}
        {filters.vista !== "mapa" && (
          <>
            <div className="mt-7 grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((property, index) => (
                <article key={property.id} className="group min-w-0">
                  <div className="relative">
                    <Link
                      to="/imoveis/$slug"
                      params={{ slug: property.slug }}
                      aria-label={`Ver fotografias de ${property.title}`}
                      className="relative block aspect-[4/3] overflow-hidden rounded-md bg-secondary"
                    >
                      <img
                        src={photoFor(property, index)}
                        alt={property.title}
                        className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
                        loading="lazy"
                      />
                      <span className="absolute left-4 top-4 rounded-sm bg-background/95 px-3 py-1.5 text-xs font-medium">
                        {property.operation === "venda" ? "Venda" : "Arrendamento"}
                      </span>
                    </Link>
                    <FavoriteButton id={property.id} className="absolute right-3 top-3" />
                  </div>
                  <div className="pt-4">
                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="size-3.5" />
                      {property.council ?? "Portugal"} · {property.reference}
                    </p>
                    <h3 className="mt-2 min-h-14 text-xl leading-snug">
                      <Link to="/imoveis/$slug" params={{ slug: property.slug }}>
                        {property.title}
                      </Link>
                    </h3>
                    <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <BedDouble className="size-4" />
                        {property.rooms}
                      </span>
                      {property.bathrooms !== null && (
                        <span className="flex items-center gap-1.5">
                          <Bath className="size-4" />
                          {property.bathrooms} WC
                        </span>
                      )}
                      {property.area_util !== null && (
                        <span className="flex items-center gap-1.5">
                          <Maximize className="size-3.5" />
                          {property.area_util} m²
                        </span>
                      )}
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-4">
                      <p className="text-lg font-medium">{price(property)}</p>
                      <Button variant="ghost" size="icon" asChild>
                        <Link to="/imoveis/$slug" params={{ slug: property.slug }} aria-label={`Ver ${property.title}`}>
                          <ArrowRight />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            {properties.length > 6 && (
              <div className="mt-12 text-center">
                <Button variant="outline" size="lg" onClick={() => setExpanded(!expanded)}>
                  {expanded ? "Mostrar menos" : "Ver todos os imóveis"}
                  <ArrowRight />
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
