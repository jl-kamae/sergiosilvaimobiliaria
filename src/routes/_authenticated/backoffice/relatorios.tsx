import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getBoReports } from "@/lib/reports.functions";
import { formatEuro } from "@/lib/valuation";

const options = queryOptions({
  queryKey: ["bo", "relatorios"],
  queryFn: () => getBoReports(),
});

export const Route = createFileRoute("/_authenticated/backoffice/relatorios")({
  head: () => ({
    meta: [
      { title: "Relatórios — Sérgio Silva Imobiliária" },
      { name: "description", content: "Origem de leads e conversão do funil." },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(options);
  },
  component: ReportsPage,
});

function ReportsPage() {
  const { data } = useSuspenseQuery(options);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase text-gold-deep">Análise</p>
        <h1 className="mt-2 text-4xl">Relatórios</h1>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
          Volume de contactos por canal e progresso do funil comercial.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Contactos totais", value: data.total },
          { label: "Escriturados", value: data.closed },
          { label: "Conversão global", value: `${data.conversionRate}%` },
          { label: "Taxa de fecho", value: `${data.winRate}%` },
        ].map((card) => (
          <div key={card.label} className="rounded-md border border-border bg-card p-5 shadow-soft">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">{card.label}</p>
            <p className="mt-3 font-display text-4xl">{card.value}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-md border border-border bg-card p-5 shadow-soft">
          <h2 className="font-display text-2xl">Leads por canal</h2>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.bySource}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="oklch(0.88 0.01 85)" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={60} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" name="Contactos" fill="oklch(0.78 0.078 85)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-md border border-border bg-card p-5 shadow-soft">
          <h2 className="font-display text-2xl">Conversão do funil</h2>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.byStatus}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="oklch(0.88 0.01 85)" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={70} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" name="Contactos" fill="oklch(0.66 0.092 82)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="rounded-md border border-border bg-paper p-5">
        <h2 className="font-display text-2xl">Feed para portais</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          XML público dos imóveis publicados, pronto para Idealista, Imovirtual e Casa Sapo (importação por URL).
        </p>
        <a
          className="mt-4 inline-flex text-sm underline underline-offset-4"
          href="/api/public/portals.xml"
          target="_blank"
          rel="noreferrer"
        >
          /api/public/portals.xml
        </a>
      </section>

      <section className="rounded-md border border-border bg-card p-5 shadow-soft">
        <h2 className="font-display text-2xl">Últimas alterações de preço</h2>
        {data.recentPriceCuts.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">Ainda sem histórico de reduções ou actualizações.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {data.recentPriceCuts.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-paper px-3 py-2 text-sm"
              >
                <span>
                  {item.title}
                  {item.reference ? ` · ${item.reference}` : ""}
                </span>
                <span>
                  {item.previous_price != null ? (
                    <span className="text-muted-foreground line-through">{formatEuro(item.previous_price)}</span>
                  ) : null}
                  {item.previous_price != null ? <span className="mx-2 text-muted-foreground">→</span> : null}
                  <span className="font-medium">{formatEuro(item.price)}</span>
                  <span className="ml-3 text-xs text-muted-foreground">
                    {new Date(item.changed_at).toLocaleDateString("pt-PT")}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
