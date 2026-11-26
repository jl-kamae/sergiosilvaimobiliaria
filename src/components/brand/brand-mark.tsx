import { LOGO_URL } from "@/lib/brand";

const MONOGRAM_URL = "/monogram.png";

export function BrandMark({ className }: { className?: string }) {
  return (
    <img
      src={LOGO_URL}
      alt="Sérgio Silva Imobiliária"
      className={className}
      loading="lazy"
      decoding="async"
    />
  );
}

/** Monograma + assinatura: a versão que se lê bem em cabeçalhos e rodapés. */
export function BrandLockup({ className }: { className?: string }) {
  return (
    <span className={className}>
      <img src={MONOGRAM_URL} alt="" aria-hidden="true" className="h-9 w-9 shrink-0" />
      <span className="leading-none">
        <span className="block font-display text-base">Sérgio Silva</span>
        <span className="mt-1 block text-[0.6rem] uppercase tracking-[0.3em] text-muted-foreground">
          Imobiliária
        </span>
      </span>
    </span>
  );
}
