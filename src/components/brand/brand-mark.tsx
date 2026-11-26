import { LOGO_URL } from "@/lib/brand";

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

export function BrandWordmark({ className }: { className?: string }) {
  return (
    <span className={className}>
      <span className="block font-display text-lg leading-none tracking-tight">Sérgio Silva</span>
      <span className="block text-[0.7rem] uppercase tracking-[0.28em] text-muted-foreground">
        Imobiliária
      </span>
    </span>
  );
}
