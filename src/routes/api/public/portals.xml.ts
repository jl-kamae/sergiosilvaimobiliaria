import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { publicFeatures } from "@/lib/property-ops";

function siteOrigin(request: Request) {
  const env = process.env["PUBLIC_SITE_URL"] || process.env["VITE_SITE_URL"];
  if (env) return env.replace(/\/$/, "");
  const url = new URL(request.url);
  return `${url.protocol}//${url.host}`;
}

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

/** Feed XML genérico para exportação a portais (Idealista / Imovirtual / Casa Sapo). */
export const Route = createFileRoute("/api/public/portals/xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = siteOrigin(request);
        const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
        const url = process.env["SUPABASE_URL"];
        if (!key || !url) return new Response("Serviço indisponível", { status: 503 });

        const client = createClient<Database>(url, key, {
          auth: { persistSession: false },
          global: {
            fetch: (input, init) => {
              const headers = new Headers(init?.headers);
              if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
                headers.delete("Authorization");
              }
              headers.set("apikey", key);
              return fetch(input, { ...init, headers });
            },
          },
        });

        const { data, error } = await client
          .from("properties")
          .select(
            "id,title,slug,reference,price,operation,property_type,rooms,bathrooms,area_util,area_bruta,year,energy_certificate,zone,council,district,description_pt,features,updated_at,property_media(url,is_primary,sort_order,kind)",
          )
          .eq("status", "publicado")
          .order("updated_at", { ascending: false });
        if (error) return new Response("Indisponível", { status: 500 });

        const items = (data ?? [])
          .map((p) => {
            const features = publicFeatures(p.features);
            const photos = (p.property_media ?? [])
              .filter((m) => m.kind !== "documento" && !m.url.includes("picsum.photos"))
              .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || (a.sort_order ?? 0) - (b.sort_order ?? 0))
              .map((m) => (m.url.startsWith("http") ? m.url : `${origin}${m.url}`));
            return `  <listing>
    <id>${escapeXml(p.reference)}</id>
    <url>${escapeXml(`${origin}/imoveis/${p.slug}`)}</url>
    <title>${escapeXml(p.title)}</title>
    <operation>${escapeXml(p.operation)}</operation>
    <property_type>${escapeXml(p.property_type)}</property_type>
    <price currency="EUR">${Number(p.price)}</price>
    <rooms>${escapeXml(p.rooms)}</rooms>
    <bathrooms>${p.bathrooms ?? ""}</bathrooms>
    <area_util>${p.area_util ?? ""}</area_util>
    <area_bruta>${p.area_bruta ?? ""}</area_bruta>
    <year>${p.year ?? ""}</year>
    <energy_certificate>${escapeXml(p.energy_certificate ?? "")}</energy_certificate>
    <location>
      <zone>${escapeXml(p.zone ?? "")}</zone>
      <council>${escapeXml(p.council ?? "")}</council>
      <district>${escapeXml(p.district ?? "")}</district>
      <country>Portugal</country>
    </location>
    <description><![CDATA[${p.description_pt ?? ""}]]></description>
    <features>${features.map((f) => `<feature>${escapeXml(f)}</feature>`).join("")}</features>
    <photos>${photos.map((photo) => `<photo>${escapeXml(photo)}</photo>`).join("")}</photos>
    <updated_at>${escapeXml(p.updated_at)}</updated_at>
  </listing>`;
          })
          .join("\n");

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<listings generated_at="${new Date().toISOString()}" source="Sergio Silva Imobiliaria" count="${data?.length ?? 0}">
${items}
</listings>
`;
        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=1800",
          },
        });
      },
    },
  },
});
