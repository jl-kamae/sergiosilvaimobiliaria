import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/public/legal-page";
import { termsSections } from "@/lib/legal-copy";

export const Route = createFileRoute("/termos")({
  head: () => ({
    meta: [
      { title: "Termos de Utilização — Sérgio Silva Imobiliária" },
      { name: "description", content: "Termos de utilização do website da Sérgio Silva Imobiliária." },
      { property: "og:title", content: "Termos de Utilização — Sérgio Silva Imobiliária" },
      { property: "og:description", content: "Condições de utilização do website." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <LegalPage title="Termos de Utilização" updated="27 de Novembro de 2026" sections={termsSections} />
  ),
});
