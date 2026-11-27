import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { saveBoRecord } from "@/lib/bo.functions";
import { funnelStages } from "@/lib/property-ops";
import { Button } from "@/components/ui/button";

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

  return (
    <div className="mt-6 overflow-x-auto pb-2">
      <div className="flex min-w-max gap-4">
        {funnelStages.map((stage) => {
          const cards = rows.filter((r) => r.status === stage.status);
          return (
            <section key={stage.id} className="w-64 shrink-0 rounded-md border border-border bg-paper p-3">
              <header className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-sm font-medium">{stage.label}</h2>
                <span className="text-xs text-muted-foreground">{cards.length}</span>
              </header>
              <div className="space-y-3">
                {cards.length === 0 && <p className="px-1 py-6 text-center text-xs text-muted-foreground">Sem contactos</p>}
                {cards.map((lead) => (
                  <article key={lead.id} className="rounded-md border border-border bg-card p-3 shadow-soft">
                    <button type="button" className="w-full text-left" onClick={() => onEdit(lead)}>
                      <p className="text-sm font-medium">{lead.name}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{lead.message || lead.email || lead.phone || "Sem notas"}</p>
                    </button>
                    <div className="mt-3 flex flex-wrap gap-1">
                      {funnelStages
                        .filter((s) => s.status !== lead.status)
                        .slice(0, 3)
                        .map((s) => (
                          <Button
                            key={s.id}
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2 text-[10px]"
                            disabled={move.isPending}
                            onClick={() => move.mutate({ id: lead.id, status: s.status, row: lead })}
                          >
                            → {s.label}
                          </Button>
                        ))}
                    </div>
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
