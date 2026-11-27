import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";

import { dashboardStatsOptions, staffIdentityOptions } from "@/lib/auth";
import { BoDashboard } from "@/components/bo-dashboard";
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

  return (
    <div>
      <BoDashboard me={me} stats={stats} />
      {me.roles.length === 0 ? (
        <Badge variant="secondary" className="mt-6 text-xs">
          Sem papel atribuído: vai ver apenas informação pública.
        </Badge>
      ) : null}
    </div>
  );
}
