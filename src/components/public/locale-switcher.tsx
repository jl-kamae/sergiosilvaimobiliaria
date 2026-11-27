import { useLocale } from "@/components/public/locale-provider";

export function LocaleSwitcher({ className = "" }: { className?: string }) {
  const { locale, setLocale, t } = useLocale();
  return (
    <div
      className={`inline-flex items-center rounded-md border border-border bg-card p-0.5 text-xs shadow-soft ${className}`}
      role="group"
      aria-label={t("locale.label")}
    >
      <button
        type="button"
        onClick={() => setLocale("pt")}
        aria-pressed={locale === "pt"}
        aria-label={t("locale.switchToPt")}
        className={`rounded-sm px-2.5 py-1.5 font-medium transition-colors ${
          locale === "pt" ? "bg-gold-soft text-foreground" : "text-muted-foreground hover:text-foreground"
        }`}
      >
        {t("locale.pt")}
      </button>
      <button
        type="button"
        onClick={() => setLocale("en")}
        aria-pressed={locale === "en"}
        aria-label={t("locale.switchToEn")}
        className={`rounded-sm px-2.5 py-1.5 font-medium transition-colors ${
          locale === "en" ? "bg-gold-soft text-foreground" : "text-muted-foreground hover:text-foreground"
        }`}
      >
        {t("locale.en")}
      </button>
    </div>
  );
}
