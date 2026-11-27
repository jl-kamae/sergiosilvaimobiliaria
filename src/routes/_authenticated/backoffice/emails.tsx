import { createFileRoute } from "@tanstack/react-router";
import { BoEmailPreview } from "@/components/bo-email-preview";

export const Route = createFileRoute("/_authenticated/backoffice/emails")({
  head: () => ({
    meta: [
      { title: "Templates de email — Sérgio Silva Imobiliária" },
      { name: "description", content: "Pré-visualização dos emails de marca." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Templates de email — Sérgio Silva Imobiliária" },
      { property: "og:description", content: "Pré-visualização dos emails de marca." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <BoEmailPreview />,
});
