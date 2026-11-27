import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ChevronRight, Mail, Phone } from "lucide-react";
import { saveBoRecord } from "@/lib/bo.functions";
import { funnelStages } from "@/lib/property-ops";

type LeadRow = Record<string, unknown> & {
  id: string;
  name: string;
  status: string;
  email?: string | null;
  phone?: string | null;
  message?: string | null;
  source?: string | null;
};

export function BoLeadsFunnel({
  rows,
  onEdit,
}: {
  rows: LeadRow[];
  onEdit: (row: LeadRow) => void;
}) {
  const save = useServerFn(saveBoRecord);
  const cache = useQueryClient();
  const move = useMutation({
    mutationFn: async ({ id, status, row }: { id: string; status: LeadRow["status"]; row: LeadRow }) => {
      await save({
        data: {
          resource: "contactos",
          id,
          values: {
            name: row.name,
            email: row.email ?? "",
            phone: row.phone ?? null,
            status,
            source: row.source ?? "outro",
            message: row.message ?? null,
            consent: row["consent"] === true,
            assigned_user_id:
              typeof row["assigned_user_id"] === "string" && row["assigned_user_id"]
                ? row["assigned_user_id"]
                : null,
          },
        },
      });
    },
    onSuccess: () => {
      toast.success("Fase actualizada.");
      void cache.invalidateQueries({ queryKey: ["bo", "contactos"] });
    },
    onError: (e) => toast.error(e.message),
  });

  const counts = Object.fromEntries(
    funnelStages.map((stage) => [stage.status, rows.filter((r) => r.status === stage.status).length]),
  ) as Record<string, number>;
  const total = rows.length;
  const activeTotal = rows.filter((r) => r.status !== "perdido").length;

  return (
    <div className="mt-2 space-y-6">
      <div className="rounded-md border border-border bg-paper p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wide text-gold-deep">Pipeline</p>
            <p className="mt-1 font-display text-2xl">
              {activeTotal} activo{activeTotal === 1 ? "" : "s"}
              <span className="ml-2 text-base text-muted-foreground">· {total} no total</span>
            </p>
          </div>
        </div>
        <ol className="mt-5 grid gap-2 sm:grid-cols-3 xl:grid-cols-6">
          {funnelStages.map((stage, index) => {
            const count = counts[stage.status] ?? 0;
            const weight = activeTotal > 0 && stage.status !== "perdido" ? count / activeTotal : 0;
            return (
              <li key={stage.id} className="min-w-0">
                <a
                  href={`#fase-${stage.id}`}
                  className="block rounded-md border border-border bg-card px-3 py-3 transition-colors hover:border-gold/45"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[11px] text-muted-foreground">
                      {index + 1}. {stage.label}
                    </span>
                    <span className="font-display text-lg leading-none">{count}</span>
                  </div>
                  <div className="mt-3 h-1 overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-gold transition-all"
                      style={{ width: `${Math.max(weight * 100, count > 0 ? 8 : 0)}%` }}
                    />
                  </div>
                </a>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {funnelStages.map((stage) => {
          const cards = rows.filter((r) => r.status === stage.status);
          return (
            <section
              key={stage.id}
              id={`fase-${stage.id}`}
              className="flex min-h-48 flex-col rounded-md border border-border bg-card scroll-mt-28"
            >
              <header className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
                <h2 className="text-sm font-medium">{stage.label}</h2>
                <span className="rounded-sm bg-secondary px-2 py-0.5 text-xs text-muted-foreground">{cards.length}</span>
              </header>
              <div className="flex-1 space-y-3 p-3">
                {cards.length === 0 && (
                  <p className="px-1 py-8 text-center text-xs text-muted-foreground">Sem contactos nesta fase</p>
                )}
                {cards.map((lead) => (
                  <article key={lead.id} className="rounded-md border border-border bg-paper p-3 shadow-soft">
                    <button type="button" className="w-full text-left" onClick={() => onEdit(lead)}>
                      <p className="text-sm font-medium">{lead.name}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                        {lead.message || "Sem notas"}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                        {lead.email && (
                          <span className="inline-flex items-center gap-1 truncate">
                            <Mail className="size-3" />
                            {lead.email}
                          </span>
                        )}
                        {lead.phone && (
                          <span className="inline-flex items-center gap-1">
                            <Phone className="size-3" />
                            {lead.phone}
                          </span>
                        )}
                      </div>
                    </button>
                    <label className="mt-3 flex items-center gap-2">
                      <span className="sr-only">Mover fase</span>
                      <select
                        className="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
                        value={lead.status}
                        disabled={move.isPending}
                        onChange={(e) => move.mutate({ id: lead.id, status: e.target.value, row: lead })}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {funnelStages.map((s) => (
                          <option key={s.id} value={s.status}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                      <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                    </label>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
