import { createServerFn } from "@tanstack/react-start";
import { publicFeatures } from "@/lib/property-ops";

/** Imóveis vendidos recentemente (via admin, só campos públicos seguros). */
export const getSoldShowcase = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("properties")
    .select(
      "id,title,slug,reference,rooms,property_type,council,zone,updated_at,property_media(url,caption,is_primary,kind,sort_order)",
    )
    .eq("status", "vendido")
    .order("updated_at", { ascending: false })
    .limit(6);
  if (error) return { items: [] as SoldItem[] };

  const items: SoldItem[] = [];
  for (const row of data ?? []) {
    const media = (row.property_media ?? [])
      .filter((m) => m.kind !== "documento")
      .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || (a.sort_order ?? 0) - (b.sort_order ?? 0));
    const cover = media.find((m) => !m.url.includes("picsum.photos")) ?? media[0];
    let image: string | null = null;
    if (cover?.caption && /^[0-9a-f-]{36}\/[0-9a-f-]+\.(jpg|png|webp)$/i.test(cover.caption)) {
      const signed = await supabaseAdmin.storage.from("property-photos").createSignedUrl(cover.caption, 60 * 60 * 12);
      image = signed.data?.signedUrl ?? null;
    }
    items.push({
      id: row.id,
      title: row.title,
      reference: row.reference,
      rooms: row.rooms,
      property_type: row.property_type,
      council: row.council,
      zone: row.zone,
      updated_at: row.updated_at,
      image,
      features: publicFeatures([]),
    });
  }
  return { items };
});

export type SoldItem = {
  id: string;
  title: string;
  reference: string;
  rooms: string;
  property_type: string;
  council: string | null;
  zone: string | null;
  updated_at: string;
  image: string | null;
  features: string[];
};
