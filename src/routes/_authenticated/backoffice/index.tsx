import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";

import { dashboardStatsOptions, staffIdentityOptions, ROLE_LABELS } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/backoffice/")({
  head: () => ({
    meta: [
      { title: "Painel — Sérgio Silva Imobiliária" },
      {
        name: "description",
        content: "Resumo do catálogo, dos contactos e da atividade da equipa.",
      },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Painel — Sérgio Silva Imobiliária" },
      {
        property: "og:description",
        content: "Resumo do catálogo, dos contactos e da atividade da equipa.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(staffIdentityOptions());
    await context.queryClient.ensureQueryData(dashboardStatsOptions());
  },
  component: DashboardPage,
});

function DashboardPage() {
  const { data: me } = useSuspenseQuery(staffIdentityOptions());
  const { data: stats } = useSuspenseQuery(dashboardStatsOptions());

  const cards = [
    { label: "Imóveis publicados", value: stats.published },
    { label: "Imóveis em carteira", value: stats.total },
    { label: "Novos contactos (30 dias)", value: stats.leadsNew },
    { label: "Contactos totais", value: stats.leadsTotal },
    { label: "Visitas agendadas", value: stats.visitsUpcoming },
    { label: "Imóveis reservados", value: stats.reserved },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl">Bom dia, {me.profile?.display_name?.split(" ")[0] ?? "team"}.</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {me.roles.length > 0
            ? `Papel${me.roles.length > 1 ? "s" : ""} nesta conta: ${me.roles
                .map((role) => ROLE_LABELS[role])
                .join(", ")}.`
            : "Ainda não tem um papel atribuído — peça a um administrador."}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Card key={card.label} className="shadow-soft">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-normal text-muted-foreground">
                {card.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-display text-4xl">{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle>Próxima fase</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>
            Esta é a base da área da equipa: entrada protegida, papéis e contagens reais da
            base de dados.
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Fase 2 — catálogo de imóveis com fotografias, mapas e filtros no site.</li>
            <li>Fase 3 — ficheiros do imóvel, donos, autorizações e contratos.</li>
            <li>Fase 4 — contactos, agenda de visitas, CRM e propostas.</li>
            <li>Fase 5 — editor de páginas, notícias e testemunhos.</li>
            <li>Fase 6 — relatórios de marketing e acesso para parceiros.</li>
            <li>Fase 7 — publicações para Facebook, Instagram, LinkedIn, TikTok e YouTube.</li>
            <li>Fase 8 — relatórios finais, backups e formação.</li>
          </ul>
        </CardContent>
      </Card>

      {me.roles.length === 0 ? (
        <Badge variant="secondary" className="text-xs">
          Sem papel atribuído: vai ver apenas informação pública.
        </Badge>
      ) : null}
    </div>
  );
}
