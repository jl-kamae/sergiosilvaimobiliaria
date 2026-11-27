export type BoMedia = {
  id: string;
  url: string;
  caption?: string | null;
  kind?: string | null;
  is_primary?: boolean | null;
  sort_order?: number | null;
};

/** Escolhe a fotografia de capa (prioriza real + is_primary). */
export function pickPropertyCover(media: BoMedia[] | null | undefined): BoMedia | null {
  if (!Array.isArray(media) || media.length === 0) return null;
  const photos = media.filter((m) => m.kind !== "documento" && typeof m.url === "string" && m.url.length > 0);
  if (photos.length === 0) return null;
  const real = photos.filter((m) => !m.url.includes("picsum.photos"));
  const pool = real.length > 0 ? real : photos;
  return (
    [...pool].sort(
      (a, b) => Number(!!b.is_primary) - Number(!!a.is_primary) || (a.sort_order ?? 0) - (b.sort_order ?? 0),
    )[0] ?? null
  );
}

export function isStoragePhotoPath(path: string | null | undefined) {
  return !!path && /^[0-9a-f-]{36}\/[0-9a-f-]+\.(jpg|png|webp)$/i.test(path);
}

export const statusTone: Record<string, string> = {
  rascunho: "bg-secondary text-secondary-foreground",
  publicado: "bg-gold-soft text-accent-foreground",
  reservado: "bg-muted text-foreground",
  vendido: "bg-foreground text-background",
  arquivado: "bg-secondary text-muted-foreground",
};
