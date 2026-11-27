import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/public/legal-page";
import { privacySections } from "@/lib/legal-copy";

export const Route = createFileRoute("/privacidade")({
  head: () => ({
    meta: [
      { title: "Política de Privacidade — Sérgio Silva Imobiliária" },
      { name: "description", content: "Como tratamos os seus dados pessoais na Sérgio Silva Imobiliária." },
      { property: "og:title", content: "Política de Privacidade — Sérgio Silva Imobiliária" },
      { property: "og:description", content: "Informação sobre o tratamento de dados pessoais (RGPD)." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <LegalPage title="Política de Privacidade" updated="27 de Novembro de 2026" sections={privacySections} />
  ),
});
