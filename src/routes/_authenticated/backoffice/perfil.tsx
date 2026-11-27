import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { staffIdentityOptions } from "@/lib/auth";
import { BoAccount } from "@/components/bo-account";

export const Route = createFileRoute("/_authenticated/backoffice/perfil")({
  head: () => ({
    meta: [
      { title: "Perfil e preferências — Sérgio Silva Imobiliária" },
      { name: "description", content: "Gerir o seu perfil e preferências na área da equipa." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Perfil e preferências — Sérgio Silva Imobiliária" },
      { property: "og:description", content: "Gerir o seu perfil e preferências na área da equipa." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(staffIdentityOptions());
  },
  component: ProfilePage,
});

function ProfilePage() {
  const { data: me } = useSuspenseQuery(staffIdentityOptions());
  return <BoAccount roles={me.roles} />;
}
