import { MapPin, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BoPropertyCover } from "@/components/bo-property-cover";
import { pickPropertyCover, statusTone, type BoMedia } from "@/lib/bo-property-cover";
import { formatEuro } from "@/lib/valuation";

type Row = Record<string, unknown>;

export function BoPropertyCards({
  rows,
  onEdit,
}: {
  rows: Row[];
  onEdit: (row: Row) => void;
}) {
  if (rows.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-border bg-paper p-12 text-center text-muted-foreground">
        Ainda não há imóveis na carteira.
      </p>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {rows.map((row) => {
        const title = String(row["title"] ?? "Imóvel");
        const media = Array.isArray(row["property_media"]) ? (row["property_media"] as BoMedia[]) : [];
        const cover = pickPropertyCover(media);
        const status = String(row["status"] ?? "");
        const council = [row["zone"], row["council"]].filter(Boolean).map(String).join(", ");
        const rooms = typeof row["rooms"] === "string" && row["rooms"] ? row["rooms"] : null;
        const type = typeof row["property_type"] === "string" ? row["property_type"] : null;

        return (
          <article
            key={String(row["id"])}
            className="group overflow-hidden rounded-md border border-border bg-card shadow-soft transition-colors hover:border-gold/45"
          >
            <button
              type="button"
              className="block w-full cursor-pointer text-left"
              onClick={() => onEdit(row)}
              aria-label={`Abrir ${title}`}
            >
              <BoPropertyCover cover={cover} title={title} />
            </button>
            <div className="space-y-3 p-4">
              <div className="flex flex-wrap items-center gap-2">
                {status && (
                  <span className={`rounded-sm px-2 py-0.5 text-[11px] capitalize ${statusTone[status] ?? "bg-secondary"}`}>
                    {status}
                  </span>
                )}
                {typeof row["reference"] === "string" && (
                  <span className="font-mono text-[11px] text-muted-foreground">{row["reference"]}</span>
                )}
              </div>
              <h2 className="font-display text-xl leading-snug">
                <button type="button" className="text-left hover:text-gold-deep" onClick={() => onEdit(row)}>
                  {title}
                </button>
              </h2>
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="size-3.5 shrink-0 text-gold-deep" />
                <span className="truncate">{council || "Localização a definir"}</span>
              </p>
              <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
                <div>
                  <p className="font-display text-2xl tracking-tight">
                    {typeof row["price"] === "number" ? formatEuro(row["price"]) : "—"}
                  </p>
                  <p className="mt-1 text-xs capitalize text-muted-foreground">
                    {[type, rooms].filter(Boolean).join(" · ") || "—"}
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => onEdit(row)}>
                  <Pencil />
                  Editar
                </Button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
