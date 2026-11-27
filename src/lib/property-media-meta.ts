/** Ligações multimédia públicas (vídeo / visita virtual) guardadas em features. */

export const MEDIA_MARKER = "__ssi_media";

export type PropertyMediaMeta = {
  video_url: string;
  tour_url: string;
};

function isMediaBlob(value: unknown): value is Record<string, unknown> {
  return (
    !!value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    (value as { [MEDIA_MARKER]?: unknown })[MEDIA_MARKER] === true
  );
}

export function emptyMediaMeta(): PropertyMediaMeta {
  return { video_url: "", tour_url: "" };
}

export function extractMediaMeta(features: unknown): PropertyMediaMeta {
  const list = Array.isArray(features) ? features : [];
  const blob = list.find(isMediaBlob);
  if (!blob) return emptyMediaMeta();
  return {
    video_url: typeof blob["video_url"] === "string" ? blob["video_url"] : "",
    tour_url: typeof blob["tour_url"] === "string" ? blob["tour_url"] : "",
  };
}

export function mergeMediaMeta(features: unknown, meta: PropertyMediaMeta): unknown[] {
  const list = (Array.isArray(features) ? features : []).filter((item) => !isMediaBlob(item));
  const cleaned: PropertyMediaMeta = {
    video_url: meta.video_url.trim(),
    tour_url: meta.tour_url.trim(),
  };
  if (!cleaned.video_url && !cleaned.tour_url) return list;
  return [...list, { [MEDIA_MARKER]: true, ...cleaned }];
}

export function stripMediaMeta(features: unknown): unknown[] {
  return (Array.isArray(features) ? features : []).filter((item) => !isMediaBlob(item));
}

/** Extrai ID de YouTube/Vimeo para embed seguro. */
export function videoEmbedUrl(raw: string): string | null {
  try {
    const url = new URL(raw.trim());
    if (url.hostname.includes("youtu.be")) {
      const id = url.pathname.replace("/", "");
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (url.hostname.includes("youtube.com")) {
      const id = url.searchParams.get("v") || url.pathname.split("/embed/")[1];
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (url.hostname.includes("vimeo.com")) {
      const id = url.pathname.split("/").filter(Boolean).pop();
      return id ? `https://player.vimeo.com/video/${id}` : null;
    }
  } catch {
    return null;
  }
  return null;
}

export function tourEmbedUrl(raw: string): string | null {
  try {
    const url = new URL(raw.trim());
    if (url.hostname.includes("matterport.com") || url.protocol === "https:") {
      return url.toString();
    }
  } catch {
    return null;
  }
  return null;
}
