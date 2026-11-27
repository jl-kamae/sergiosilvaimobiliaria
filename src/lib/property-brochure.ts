import { COMPANY_NAME, LOGO_URL, TAGLINE } from "@/lib/brand";

export type BrochureProperty = {
  title: string;
  reference: string;
  price: number;
  operation: string;
  rooms: string;
  bathrooms: number | null;
  area_util: number | null;
  area_bruta: number | null;
  year: number | null;
  energy_certificate: string | null;
  property_type: string;
  zone: string | null;
  council: string | null;
  district: string | null;
  description_pt: string | null;
  features: unknown;
  photos: { url: string; caption: string | null }[];
};

function euro(value: number) {
  return new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** Abre uma brochura comercial pronta a imprimir / guardar como PDF. */
export function openPropertyBrochure(property: BrochureProperty, contact: { phone: string; email: string }) {
  const features = Array.isArray(property.features)
    ? property.features.filter((f): f is string => typeof f === "string")
    : [];
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const absolute = (url: string) => (url.startsWith("http") ? url : `${origin}${url}`);
  const photos = property.photos.slice(0, 6).map((p) => ({ ...p, url: absolute(p.url) }));
  const location = [property.zone, property.council, property.district].filter(Boolean).join(", ");
  const logoSrc = absolute(LOGO_URL);
  const html = `<!DOCTYPE html>
<html lang="pt-PT">
<head>
<meta charset="utf-8"/>
<title>${escapeHtml(property.title)} — ${escapeHtml(COMPANY_NAME)}</title>
<style>
  @page { margin: 14mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Georgia, "Times New Roman", serif; color: #2a241c; background: #fff; }
  .bar { height: 6px; background: linear-gradient(90deg, #c4a574, #e2d2b0); }
  header { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 18px 0 14px; border-bottom: 1px solid #e5ddd0; }
  header img { height: 52px; width: auto; }
  header p { margin: 0; font-size: 11px; letter-spacing: .22em; text-transform: uppercase; color: #8a7a63; text-align: right; }
  h1 { font-size: 28px; font-weight: 500; margin: 22px 0 8px; line-height: 1.2; }
  .meta { font-size: 13px; color: #6b6256; margin: 0 0 18px; }
  .price { font-size: 26px; margin: 0 0 18px; color: #2a241c; }
  .grid { display: grid; grid-template-columns: 1.4fr 1fr; gap: 22px; }
  .hero { width: 100%; aspect-ratio: 16/10; object-fit: cover; border-radius: 4px; background: #f3eee6; }
  .thumbs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 8px; }
  .thumbs img { width: 100%; height: 78px; object-fit: cover; border-radius: 3px; }
  dl { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 16px; margin: 0; font-size: 13px; }
  dt { color: #8a7a63; margin: 0; } dd { margin: 2px 0 0; text-transform: capitalize; }
  .desc { font-size: 13px; line-height: 1.65; color: #4a4338; white-space: pre-wrap; }
  ul { margin: 10px 0 0; padding-left: 18px; font-size: 13px; }
  footer { margin-top: 28px; padding-top: 12px; border-top: 1px solid #e5ddd0; font-size: 12px; color: #6b6256; display: flex; justify-content: space-between; gap: 16px; }
  @media print { .noprint { display: none !important; } }
</style>
</head>
<body>
  <div class="bar"></div>
  <header>
    <img src="${escapeHtml(logoSrc)}" alt="${escapeHtml(COMPANY_NAME)}"/>
    <p>${escapeHtml(TAGLINE)}</p>
  </header>
  <h1>${escapeHtml(property.title)}</h1>
  <p class="meta">${escapeHtml(property.reference)} · ${escapeHtml(location || "Portugal")} · ${property.operation === "arrendamento" ? "Arrendamento" : "Venda"}</p>
  <p class="price">${euro(property.price)}${property.operation === "arrendamento" ? " / mês" : ""}</p>
  <div class="grid">
    <div>
      ${photos[0] ? `<img class="hero" src="${escapeHtml(photos[0].url)}" alt=""/>` : ""}
      ${photos.length > 1 ? `<div class="thumbs">${photos.slice(1).map((p) => `<img src="${escapeHtml(p.url)}" alt=""/>`).join("")}</div>` : ""}
    </div>
    <div>
      <dl>
        <div><dt>Tipologia</dt><dd>${escapeHtml(property.rooms || "—")}</dd></div>
        <div><dt>Casas de banho</dt><dd>${property.bathrooms ?? "—"}</dd></div>
        <div><dt>Área útil</dt><dd>${property.area_util ? `${property.area_util} m²` : "—"}</dd></div>
        <div><dt>Área bruta</dt><dd>${property.area_bruta ? `${property.area_bruta} m²` : "—"}</dd></div>
        <div><dt>Tipo</dt><dd>${escapeHtml(property.property_type || "—")}</dd></div>
        <div><dt>Ano</dt><dd>${property.year ?? "—"}</dd></div>
        <div><dt>Cert. energético</dt><dd>${escapeHtml(property.energy_certificate || "—")}</dd></div>
        <div><dt>Localização</dt><dd>${escapeHtml(location || "—")}</dd></div>
      </dl>
      ${features.length ? `<ul>${features.map((f) => `<li>${escapeHtml(f)}</li>`).join("")}</ul>` : ""}
    </div>
  </div>
  ${property.description_pt ? `<h2 style="font-size:18px;margin:26px 0 8px;font-weight:500">Sobre este imóvel</h2><p class="desc">${escapeHtml(property.description_pt)}</p>` : ""}
  <footer>
    <span>${escapeHtml(COMPANY_NAME)} · ${escapeHtml(contact.phone)} · ${escapeHtml(contact.email)}</span>
    <span>Ficha comercial · ${new Date().toLocaleDateString("pt-PT")}</span>
  </footer>
  <script>window.onload=function(){setTimeout(function(){window.print()},250)}</script>
</body>
</html>`;

  // Sem "noopener": com essa feature window.open devolve null e não dá para escrever a brochura.
  const win = window.open("", "_blank", "width=960,height=720");
  if (!win) throw new Error("Permita janelas pop-up para descarregar a ficha em PDF.");
  win.opener = null;
  win.document.open();
  win.document.write(html);
  win.document.close();
}
