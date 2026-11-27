import { useEffect, useState, useTransition } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { contentFlagFields } from "@/lib/bo-models";
import { updateSectionVisibility } from "@/lib/bo.functions";

type FlagKey =
  | "hide_values"
  | "hide_quote"
  | "hide_about"
  | "hide_buyer_alert"
  | "hide_testimonials"
  | "hide_sold";

const defaults: Record<FlagKey, boolean> = {
  hide_values: false,
  hide_quote: false,
  hide_about: false,
  hide_buyer_alert: false,
  hide_testimonials: false,
  hide_sold: false,
};

export function BoSectionVisibility({ row }: { row: Record<string, unknown> | undefined }) {
  const save = useServerFn(updateSectionVisibility);
  const cache = useQueryClient();
  const [pending, start] = useTransition();
  const [flags, setFlags] = useState(defaults);

  useEffect(() => {
    if (!row) return;
    setFlags({
      hide_values: row["hide_values"] === true,
      hide_quote: row["hide_quote"] === true,
      hide_about: row["hide_about"] === true,
      hide_buyer_alert: row["hide_buyer_alert"] === true,
      hide_testimonials: row["hide_testimonials"] === true,
      hide_sold: row["hide_sold"] === true,
    });
  }, [row]);

  function toggle(key: FlagKey) {
    const next = { ...flags, [key]: !flags[key] };
    setFlags(next);
    start(async () => {
      try {
        await save({ data: next });
        toast.success(next[key] ? "Secção ocultada no site." : "Secção visível no site.");
        void cache.invalidateQueries({ queryKey: ["bo", "definicoes"] });
      } catch (error) {
        setFlags(flags);
        toast.error(error instanceof Error ? error.message : "Não foi possível guardar.");
      }
    });
  }

  return (
    <section className="rounded-md border border-border bg-card p-5 shadow-soft sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl">Secções do site público</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Ligue ou desligue cada bloco da página inicial. O interruptor controla a secção inteira, mesmo
            que existam testemunhos ou imóveis vendidos.
          </p>
        </div>
        {pending && <p className="text-xs text-muted-foreground">A guardar…</p>}
      </div>
      <ul className="mt-6 divide-y divide-border rounded-md border border-border">
        {contentFlagFields.map((field) => {
          const key = field.key as FlagKey;
          const hidden = flags[key];
          const visible = !hidden;
          return (
            <li key={key} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
              <div className="min-w-0">
                <p className="text-sm font-medium">{field.label}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {visible ? "Visível na página inicial" : "Oculta na página inicial"}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={visible}
                disabled={pending}
                onClick={() => toggle(key)}
                className={`inline-flex items-center gap-2 rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                  visible
                    ? "border-gold bg-gold-soft text-foreground"
                    : "border-border bg-background text-muted-foreground"
                }`}
              >
                {visible ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
                {visible ? "Ativa" : "Desligada"}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
