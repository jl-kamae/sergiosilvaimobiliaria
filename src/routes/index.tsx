import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { useQuery, queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { BrandLockup, BrandMark } from "@/components/brand/brand-mark";
import { Button } from "@/components/ui/button";
import { COMPANY_NAME, TAGLINE } from "@/lib/brand";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sérgio Silva Imobiliária — Comprar ou vender casa, sem complicações" },
      {
        name: "description",
        content:
          "Sérgio Silva Imobiliária: casas, apartamentos e terrenos no distrito de Viseu. Procure imóveis, fale connosco e acompanhe as novidades.",
      },
      { property: "og:title", content: "Sérgio Silva Imobiliária" },
      {
        property: "og:description",
        content:
          "Casas, apartamentos e terrenos no distrito de Viseu. Procure imóveis e fale connosco.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LandingPage,
});

const publicSnapshotOptions = queryOptions({
  queryKey: ["public", "snapshot"],
  queryFn: async () => {
    const [properties, settings] = await Promise.all([
      supabase
        .from("properties")
        .select("id", { count: "exact", head: true })
        .eq("status", "publicado"),
      supabase
        .from("site_settings")
        .select("company_name, tagline, phone, email, address, socials")
        .eq("id", 1)
        .maybeSingle(),
    ]);

    return {
      publishedCount: properties.count ?? 0,
      settings: settings.data,
    };
  },
});

function LandingPage() {
  const hydrated = useHydrated();
  const { data } = useQuery({ ...publicSnapshotOptions, enabled: hydrated });

  const settings = data?.settings;
  const socials = (settings?.socials ?? {}) as Record<string, string>;

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <BrandLockup className="flex items-center gap-3" />
        <Link to="/backoffice">
          <Button variant="outline" size="sm">
            Área da equipa
          </Button>
        </Link>
      </header>

      <main className="mx-auto max-w-6xl px-6">
        <section className="grid gap-12 py-16 lg:grid-cols-[1.15fr_1fr] lg:py-24">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-gold-deep">
              Mediação imobiliária
            </p>
            <h1 className="mt-5 max-w-xl text-5xl leading-[1.05] sm:text-6xl">{TAGLINE}</h1>
            <p className="mt-6 max-w-md text-base text-muted-foreground">
              Acompanhamos a compra, a venda e o arrendamento de casas no distrito de Viseu, com
              avaliação de mercado, fotografias profissionais e acompanhamento até à escritura.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link to="/backoffice">Ver imóveis</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href={settings?.email ? `mailto:${settings.email}` : "#contactos"}>
                  Falar connosco
                </a>
              </Button>
            </div>

            <dl className="mt-12 grid max-w-md grid-cols-2 gap-6 border-t border-border pt-6">
              <div>
                <dt className="text-xs uppercase tracking-widest text-muted-foreground">
                  Imóveis publicados
                </dt>
                <dd className="mt-1 font-display text-3xl">{data?.publishedCount ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-widest text-muted-foreground">
                  Zona de ação
                </dt>
                <dd className="mt-1 font-display text-3xl">Viseu</dd>
              </div>
            </dl>
          </div>

          <div className="relative hidden items-center justify-center lg:flex">
            <div className="absolute inset-0 rounded-3xl bg-secondary" />
            <div className="relative rounded-2xl bg-card p-10 shadow-lift">
              <BrandMark className="h-64 w-auto" />
            </div>
          </div>
        </section>

        <section id="contactos" className="border-t border-border py-16">
          <div className="grid gap-8 sm:grid-cols-3">
            <div>
              <h2 className="text-2xl">Contactos</h2>
              <p className="mt-3 text-sm text-muted-foreground">
                {settings?.address ?? "Distrito de Viseu, Portugal"}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-medium">Telefone</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {settings?.phone ?? "A indicar pela equipa"}
              </p>
              <h3 className="mt-4 text-sm font-medium">Email</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {settings?.email ?? "A indicar pela equipa"}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-medium">Redes sociais</h3>
              <ul className="mt-1 space-y-1 text-sm text-muted-foreground">
                {Object.entries(socials)
                  .filter(([, url]) => typeof url === "string" && url.length > 0)
                  .map(([network, url]) => (
                    <li key={network}>
                      <a
                        className="underline-offset-4 hover:underline"
                        href={String(url)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {network}
                      </a>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-8 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {COMPANY_NAME}. Todos os direitos reservados.
          </p>
          <Link to="/backoffice" className="underline-offset-4 hover:underline">
            Área reservada à equipa
          </Link>
        </div>
      </footer>
    </div>
  );
}
