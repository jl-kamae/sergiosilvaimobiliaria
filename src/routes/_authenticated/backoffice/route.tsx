import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { ROLE_LABELS, staffIdentityOptions, type AppRole } from "@/lib/auth";
import { BrandLockup } from "@/components/brand/brand-mark";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/backoffice")({
  head: () => ({
    meta: [
      { title: "Área da equipa — Sérgio Silva Imobiliária" },
      {
        name: "description",
        content: "Painel interno da Sérgio Silva Imobiliária.",
      },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Área da equipa — Sérgio Silva Imobiliária" },
      {
        property: "og:description",
        content: "Painel interno da Sérgio Silva Imobiliária.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(staffIdentityOptions());
  },
  component: BackofficeShell,
});

const NAV: { to: string; label: string }[] = [
  { to: "/backoffice", label: "Painel" },
  { to: "/backoffice/equipa", label: "Equipa" },
];

function BackofficeShell() {
  const { data: me } = useSuspenseQuery(staffIdentityOptions());
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  async function signOut() {
    await supabase.auth.signOut();
    toast.success("Sessão terminada.");
    void navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-6 py-3">
          <Link to="/backoffice" className="flex items-center gap-3">
            <BrandLockup className="flex items-center gap-3" />
          </Link>

          <nav className="flex items-center gap-1">
            {NAV.map((item) => {
              const active =
                item.to === "/backoffice"
                  ? pathname === "/backoffice"
                  : pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={
                    active
                      ? "rounded-md bg-secondary px-3 py-1.5 text-sm font-medium text-foreground"
                      : "rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
                  }
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium leading-tight">
                {me.profile?.display_name ?? me.email ?? "Conta da equipa"}
              </p>
              <p className="text-xs text-muted-foreground">
                {me.roles.length > 0
                  ? me.roles.map((role: AppRole) => ROLE_LABELS[role]).join(" · ")
                  : "Sem papel atribuído"}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={signOut}>
              Sair
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <Outlet />
      </main>
    </div>
  );
}
