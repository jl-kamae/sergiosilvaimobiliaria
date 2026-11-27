/** Interruptor visual consistente (ativo/inativo) para preferências do BO. */

export function BoToggle({
  on,
  disabled,
  onClick,
  label,
}: {
  on: boolean;
  disabled?: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex h-7 w-12 shrink-0 items-center rounded-full border p-0.5 transition-colors disabled:opacity-60 ${
        on ? "justify-end border-gold-deep/30 bg-gold" : "justify-start border-border bg-muted"
      }`}
    >
      <span className="block size-5 rounded-full bg-card shadow-sm ring-1 ring-black/5" />
    </button>
  );
}
