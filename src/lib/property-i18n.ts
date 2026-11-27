/** Título/descrição em inglês guardados em features (sem migração de schema). */

export const I18N_MARKER = "__ssi_i18n";

export type PropertyI18n = {
  title_en: string;
  description_en: string;
};

function isI18nBlob(value: unknown): value is Record<string, unknown> {
  return (
    !!value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    (value as { [I18N_MARKER]?: unknown })[I18N_MARKER] === true
  );
}

export function emptyI18n(): PropertyI18n {
  return { title_en: "", description_en: "" };
}

export function extractI18n(features: unknown): PropertyI18n {
  const list = Array.isArray(features) ? features : [];
  const blob = list.find(isI18nBlob);
  if (!blob) return emptyI18n();
  return {
    title_en: typeof blob["title_en"] === "string" ? blob["title_en"] : "",
    description_en: typeof blob["description_en"] === "string" ? blob["description_en"] : "",
  };
}

export function mergeI18n(features: unknown, i18n: PropertyI18n): unknown[] {
  const list = (Array.isArray(features) ? features : []).filter((item) => !isI18nBlob(item));
  const cleaned: PropertyI18n = {
    title_en: i18n.title_en.trim(),
    description_en: i18n.description_en.trim(),
  };
  if (!cleaned.title_en && !cleaned.description_en) return list;
  return [...list, { [I18N_MARKER]: true, ...cleaned }];
}

export function localizedPropertyText(
  locale: "pt" | "en",
  pt: { title: string; description: string | null },
  i18n?: PropertyI18n | null,
) {
  if (locale !== "en") {
    return { title: pt.title, description: pt.description };
  }
  return {
    title: i18n?.title_en?.trim() || pt.title,
    description: i18n?.description_en?.trim() || pt.description,
  };
}
