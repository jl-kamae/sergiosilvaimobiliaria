import { lazy, Suspense, useEffect, useState } from "react";
import { ClientOnly, Link } from "@tanstack/react-router";
import { List, Map as MapIcon, SlidersHorizontal, ArrowRight, Bath, BedDouble, MapPin, Maximize } from "lucide-react";
import { filterProperties, emptyFilters, amenityFilters, type PropertyFilters } from "@/lib/property-filters";
import type { AmenityId } from "@/lib/property-amenities";
import { readFavorites } from "@/lib/favorites";
import { FavoriteButton } from "@/components/public/favorite-button";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/components/public/locale-provider";
import { localizedCms } from "@/lib/i18n-messages";
import { localizedPropertyText, type PropertyI18n } from "@/lib/property-i18n";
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
  i18n?: PropertyI18n;
};

const sel = "h-11 w-full rounded-md border border-input bg-background px-3 text-sm";
const photos = [exterior.url, livingRoom.url, house.url, interior.url];

const price = (property: ShowcaseProperty, locale: "pt" | "en", monthLabel: string) =>
  `${new Intl.NumberFormat(locale === "en" ? "en-GB" : "pt-PT", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(property.price)}${property.operation === "arrendamento" ? ` ${monthLabel}` : ""}`;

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
  const { locale, t } = useLocale();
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
              {localizedCms(locale, content, "showcase_kicker", "showcase.kicker")}
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl">
              {localizedCms(locale, content, "showcase_title", "showcase.title")}
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            {localizedCms(locale, content, "showcase_text", "showcase.text")}
          </p>
        </div>
        {properties.some(
          (p) => p.property_media.length === 0 || p.property_media.every((m) => m.url.includes("picsum.photos")),
        ) && <p className="mt-5 text-xs text-muted-foreground">{t("showcase.illustrative")}</p>}

        <div className="mt-7 rounded-md border border-border bg-card p-4" role="search" aria-label={t("showcase.filters")}>
          <p className="mb-3 flex items-center gap-2 text-sm font-medium">
            <SlidersHorizontal className="size-4 text-gold-deep" />
            {t("showcase.search")}
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <select
              aria-label={t("showcase.buyRent")}
              className={sel}
              value={filters.operacao}
              onChange={(e) => set({ operacao: e.target.value })}
            >
              <option value="">{t("showcase.buyRent")}</option>
              <option value="venda">{t("showcase.buy")}</option>
              <option value="arrendamento">{t("showcase.rent")}</option>
            </select>
            <select aria-label={t("showcase.allTypes")} className={sel} value={filters.tipo} onChange={(e) => set({ tipo: e.target.value })}>
              <option value="">{t("showcase.allTypes")}</option>
              {types.map((typeName) => (
                <option key={typeName} value={typeName} className="capitalize">
                  {typeName.charAt(0).toUpperCase() + typeName.slice(1)}
                </option>
              ))}
            </select>
            <select
              aria-label={t("showcase.allCouncils")}
              className={sel}
              value={filters.concelho}
              onChange={(e) => set({ concelho: e.target.value })}
            >
              <option value="">{t("showcase.allCouncils")}</option>
              {councils.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              aria-label={t("showcase.typology")}
              className={sel}
              value={filters.tipologia}
              onChange={(e) => set({ tipologia: e.target.value })}
            >
              <option value="">{t("showcase.anyTypology")}</option>
              {["T0", "T1", "T2", "T3", "T4+"].map((tip) => (
                <option key={tip} value={tip}>
                  {tip}
                </option>
              ))}
            </select>
            <select
              aria-label={t("showcase.maxPrice")}
              className={sel}
              value={String(filters.precoMax)}
              onChange={(e) => set({ precoMax: Number(e.target.value) })}
            >
              <option value="0">{t("showcase.anyPrice")}</option>
              {[1000, 150000, 250000, 400000, 600000, 1000000].map((v) => (
                <option key={v} value={v}>
                  {t("showcase.until")} {v.toLocaleString(locale === "en" ? "en-GB" : "pt-PT")} €
                  {v === 1000 ? ` ${t("showcase.month")}` : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-3 grid items-center gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="number"
              min={0}
              inputMode="numeric"
              aria-label={t("showcase.areaMinAria")}
              className={sel}
              value={filters.areaMin || ""}
              placeholder={t("showcase.areaMin")}
              onChange={(e) => set({ areaMin: Number(e.target.value) || 0 })}
            />
            <input
              type="number"
              min={0}
              inputMode="numeric"
              aria-label={t("showcase.areaMaxAria")}
              className={sel}
              value={filters.areaMax || ""}
              placeholder={t("showcase.areaMax")}
              onChange={(e) => set({ areaMax: Number(e.target.value) || 0 })}
            />
            <select aria-label={t("showcase.bathrooms")} className={sel} value={String(filters.wcMin)} onChange={(e) => set({ wcMin: Number(e.target.value) })}>
              <option value="0">{t("showcase.anyWc")}</option>
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n}
                  {t("showcase.wcPlus")}
                </option>
              ))}
            </select>
            <select
              aria-label={t("showcase.energy")}
              className={sel}
              value={filters.energia}
              onChange={(e) => set({ energia: e.target.value })}
            >
              <option value="">{t("showcase.anyEnergy")}</option>
              {(energies.length ? energies : ["A+", "A", "B", "B-", "C", "D", "E", "F"]).map((energy) => (
                <option key={energy} value={energy}>
                  {t("showcase.class")} {energy}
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
                  {t(`amenity.${amenity.id}` as "amenity.garagem")}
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
              {t("showcase.favoritesOnly")} ({favoriteIds.length})
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {properties.length} {properties.length === 1 ? t("showcase.foundOne") : t("showcase.found")}
              {active ? (
                <>
                  {" "}
                  ·{" "}
                  <button
                    type="button"
                    className="underline underline-offset-4"
                    onClick={() => set({ ...emptyFilters, vista: filters.vista })}
                  >
                    {t("showcase.clear")}
                  </button>
                </>
              ) : null}
            </p>
            <div className="inline-flex rounded-md border border-border p-1">
              <Button size="sm" variant={filters.vista === "mapa" ? "ghost" : "default"} onClick={() => set({ vista: "lista" })}>
                <List />
                {t("showcase.list")}
              </Button>
              <Button size="sm" variant={filters.vista === "mapa" ? "default" : "ghost"} onClick={() => set({ vista: "mapa" })}>
                <MapIcon />
                {t("showcase.map")}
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
            <p className="mt-2 text-xs text-muted-foreground">{t("showcase.mapApprox")}</p>
          </div>
        )}
        {loading && (
          <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3" aria-label={t("showcase.loading")}>
            {[0, 1, 2].map((item) => (
              <div key={item} className="aspect-[4/3] animate-pulse rounded-md bg-muted" />
            ))}
          </div>
        )}
        {failed && (
          <p className="py-12 text-muted-foreground">{t("showcase.loadError")}</p>
        )}
        {!loading && !failed && properties.length === 0 && (
          <div className="py-12">
            <p className="text-muted-foreground">
              {all.length ? t("showcase.emptyFilters") : t("showcase.emptyNone")}
            </p>
            <Button asChild variant="outline" className="mt-5">
              <a href="#alerta-imovel">
                {t("showcase.createAlert")}
                <ArrowRight />
              </a>
            </Button>
          </div>
        )}
        {filters.vista !== "mapa" && (
          <>
            <div className="mt-7 grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((property, index) => {
                const text = localizedPropertyText(
                  locale,
                  { title: property.title, description: null },
                  property.i18n,
                );
                return (
                <article key={property.id} className="group min-w-0">
                  <div className="relative">
                    <Link
                      to="/imoveis/$slug"
                      params={{ slug: property.slug }}
                      aria-label={`${t("showcase.viewPhotos")} ${text.title}`}
                      className="relative block aspect-[4/3] overflow-hidden rounded-md bg-secondary"
                    >
                      <img
                        src={photoFor(property, index)}
                        alt={text.title}
                        className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
                        loading="lazy"
                      />
                      <span className="absolute left-4 top-4 rounded-sm bg-background/95 px-3 py-1.5 text-xs font-medium">
                        {property.operation === "venda" ? t("showcase.sale") : t("showcase.rental")}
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
                        {text.title}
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
                          {property.bathrooms} {t("property.wc")}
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
                      <p className="text-lg font-medium">{price(property, locale, t("showcase.month"))}</p>
                      <Button variant="ghost" size="icon" asChild>
                        <Link to="/imoveis/$slug" params={{ slug: property.slug }} aria-label={`${t("showcase.view")} ${text.title}`}>
                          <ArrowRight />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </article>
                );
              })}
            </div>
            {properties.length > 6 && (
              <div className="mt-12 text-center">
                <Button variant="outline" size="lg" onClick={() => setExpanded(!expanded)}>
                  {expanded ? t("showcase.showLess") : t("showcase.showAll")}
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
