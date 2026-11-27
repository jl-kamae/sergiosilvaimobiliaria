import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/public/legal-page";
import { cookiesSections } from "@/lib/legal-copy";

export const Route = createFileRoute("/cookies")({
  head: () => ({
    meta: [
      { title: "Política de Cookies — Sérgio Silva Imobiliária" },
      { name: "description", content: "Como utilizamos cookies no website da Sérgio Silva Imobiliária." },
      { property: "og:title", content: "Política de Cookies — Sérgio Silva Imobiliária" },
      { property: "og:description", content: "Informação sobre cookies essenciais e opcionais." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <LegalPage title="Política de Cookies" updated="27 de Novembro de 2026" sections={cookiesSections} />
  ),
});
