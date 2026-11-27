import { Link } from "@tanstack/react-router";
import { gdprPurposeCopy, type GdprPurpose } from "@/lib/form-security";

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
  const copy = gdprPurposeCopy[purpose];
  return (
    <div className={`space-y-3 ${className}`}>
      <p className="text-xs leading-relaxed text-muted-foreground">{copy.purpose}</p>
      <label className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground">
        <input
          type="checkbox"
          className="mt-1 size-4 accent-[var(--gold-deep)]"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span>
          {copy.consent} Consulte a{" "}
          <Link to="/privacidade" className="underline underline-offset-4 hover:text-foreground">
            Política de Privacidade
          </Link>
          .
        </span>
      </label>
    </div>
  );
}
