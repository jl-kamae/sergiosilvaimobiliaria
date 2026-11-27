import { createFileRoute } from "@tanstack/react-router";
import { BoPreferences } from "@/components/bo-preferences";

export const Route = createFileRoute("/_authenticated/backoffice/preferencias")({
  head: () => ({
    meta: [
      { title: "Preferências — Sérgio Silva Imobiliária" },
      { name: "description", content: "Preferências pessoais da área da equipa." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Preferências — Sérgio Silva Imobiliária" },
      { property: "og:description", content: "Preferências pessoais da área da equipa." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <BoPreferences />,
});
