import { useQuery } from "@tanstack/react-query";
import { getPropertyPriceHistory } from "@/lib/price-history.functions";
import { formatEuro } from "@/lib/valuation";

export function BoPriceHistory({ propertyId }: { propertyId: string }) {
  const { data, isPending } = useQuery({
    queryKey: ["bo", "price-history", propertyId],
    queryFn: () => getPropertyPriceHistory({ data: { propertyId } }),
  });

  return (
    <section className="sm:col-span-2 space-y-3 border-t border-border pt-6">
      <div>
        <p className="text-xs uppercase text-gold-deep">Mercado</p>
        <h3 className="mt-1 text-lg">Histórico de preços</h3>
      </div>
      {isPending ? (
        <p className="text-sm text-muted-foreground">A carregar…</p>
      ) : (data?.items.length ?? 0) === 0 ? (
        <p className="text-sm text-muted-foreground">
          Ainda sem alterações de preço. Quando o valor for actualizado, o histórico fica aqui.
        </p>
      ) : (
        <ul className="space-y-2">
          {data?.items.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-paper px-3 py-2 text-sm"
            >
              <span>
                {item.previous_price != null ? (
                  <>
                    <span className="text-muted-foreground line-through">{formatEuro(item.previous_price)}</span>
                    <span className="mx-2 text-muted-foreground">→</span>
                  </>
                ) : null}
                <span className="font-medium">{formatEuro(item.price)}</span>
              </span>
              <span className="text-xs text-muted-foreground">
                {item.author} · {new Date(item.changed_at).toLocaleString("pt-PT")}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
