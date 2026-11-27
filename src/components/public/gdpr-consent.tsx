import { Link } from "@tanstack/react-router";
import type { GdprPurpose } from "@/lib/form-security";
import { useLocale } from "@/components/public/locale-provider";
import type { MessageKey } from "@/lib/i18n-messages";

const purposeKeys: Record<GdprPurpose, { purpose: MessageKey; consent: MessageKey }> = {
  avaliacao: { purpose: "gdpr.avaliacao.purpose", consent: "gdpr.avaliacao.consent" },
  alerta_comprador: { purpose: "gdpr.alerta.purpose", consent: "gdpr.alerta.consent" },
  visita: { purpose: "gdpr.visita.purpose", consent: "gdpr.visita.consent" },
};

export function GdprConsent({
  purpose,
  checked,
  onChange,
  className = "sm:col-span-2",
}: {
  purpose: GdprPurpose;
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
}) {
  const { t } = useLocale();
  const keys = purposeKeys[purpose];
  return (
    <div className={`space-y-3 ${className}`}>
      <p className="text-xs leading-relaxed text-muted-foreground">{t(keys.purpose)}</p>
      <label className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground">
        <input
          type="checkbox"
          className="mt-1 size-4 accent-[var(--gold-deep)]"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span>
          {t(keys.consent)} {t("gdpr.consult")}{" "}
          <Link to="/privacidade" className="underline underline-offset-4 hover:text-foreground">
            {t("gdpr.privacyLink")}
          </Link>
          .
        </span>
      </label>
    </div>
  );
}
