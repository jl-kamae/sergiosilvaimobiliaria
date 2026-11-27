import { createFileRoute } from "@tanstack/react-router";
import { BoChangelog } from "@/components/bo-changelog";
import { APP_VERSION } from "@/lib/changelog";

export const Route = createFileRoute("/_authenticated/backoffice/versao")({
  head: () => ({
    meta: [
      { title: `Changelog v${APP_VERSION} — Sérgio Silva Imobiliária` },
      { name: "description", content: "Histórico de versões da plataforma." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: `Changelog v${APP_VERSION} — Sérgio Silva Imobiliária` },
      { property: "og:description", content: "Histórico de versões da plataforma." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <BoChangelog />,
});
