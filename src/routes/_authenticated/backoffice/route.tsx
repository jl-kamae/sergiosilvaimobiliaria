import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  LayoutDashboard,
  Building2,
  Users,
  CalendarDays,
  FileText,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  ExternalLink,
  Activity,
  MessageSquareQuote,
  ChartColumn,
  UserRound,
  Bell,
  ChevronDown,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { staffIdentityOptions } from "@/lib/auth";
import { initialsFromName } from "@/lib/activity-labels";
import { APP_VERSION } from "@/lib/changelog";
import { BrandLockup } from "@/components/brand/brand-mark";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const Route = createFileRoute("/_authenticated/backoffice")({
  head: () => ({
    meta: [
      { title: "Área da equipa — Sérgio Silva Imobiliária" },
      { name: "description", content: "Gestão reservada da imobiliária." },
      { property: "og:title", content: "Área da equipa — Sérgio Silva Imobiliária" },
      { property: "og:description", content: "Gestão reservada da imobiliária." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(staffIdentityOptions());
  },
  component: Shell,
});

const nav = [
  { to: "/backoffice", label: "Visão geral", icon: LayoutDashboard },
  { to: "/backoffice/imoveis", label: "Imóveis", icon: Building2 },
  { to: "/backoffice/contactos", label: "Contactos", icon: Users },
  { to: "/backoffice/agenda", label: "Agenda", icon: CalendarDays },
  { to: "/backoffice/testemunhos", label: "Testemunhos", icon: MessageSquareQuote },
  { to: "/backoffice/relatorios", label: "Relatórios", icon: ChartColumn },
  { to: "/backoffice/conteudos", label: "Conteúdos", icon: FileText },
  { to: "/backoffice/atividade", label: "Atividade", icon: Activity },
  { to: "/backoffice/equipa", label: "Equipa", icon: Users },
  { to: "/backoffice/definicoes", label: "Definições", icon: Settings },
] as const;

function Shell() {
  const { data: me } = useSuspenseQuery(staffIdentityOptions());
  const cache = useQueryClient();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [collapsed, setCollapsed] = useState(false);

  async function signout() {
    await cache.cancelQueries();
    cache.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }

  if (!me.roles.length) {
    return (
      <main className="mx-auto max-w-xl px-6 py-20">
        <h1 className="text-3xl">Acesso reservado</h1>
        <p className="mt-4 text-muted-foreground">Esta conta não faz parte da equipa autorizada.</p>
        <Button className="mt-6" onClick={signout}>
          Sair
        </Button>
      </main>
    );
  }

  const current = pathname.startsWith("/backoffice/perfil")
    ? { label: "Perfil" }
    : pathname.startsWith("/backoffice/preferencias")
      ? { label: "Preferências" }
      : pathname.startsWith("/backoffice/versao")
        ? { label: "Versão" }
        : pathname.startsWith("/backoffice/emails")
          ? { label: "Emails" }
          : nav.find((n) => n.to === pathname || (n.to !== "/backoffice" && pathname.startsWith(n.to)));
  const displayName = me.profile?.display_name?.trim() || "Equipa";
  const initials = initialsFromName(displayName);

  return (
    <div className="flex min-h-screen bg-background">
      <aside
        className={`${collapsed ? "w-16" : "w-56"} sticky top-0 flex h-screen shrink-0 flex-col border-r border-border bg-secondary transition-all max-md:w-16`}
      >
        <div className="h-20 border-b border-border px-4 py-5">
          <div className={collapsed ? "hidden" : "max-md:hidden"}>
            <BrandLockup className="flex items-center gap-2" />
          </div>
        </div>
        <nav className="flex-1 space-y-2 p-3" aria-label="Gestão">
          {nav.map(({ to, label, icon: Icon }) => (
            <Button
              key={to}
              variant="ghost"
              asChild
              className={`w-full justify-start px-3 ${
                pathname === to || pathname === `${to}/` ? "bg-card shadow-soft" : ""
              }`}
            >
              <Link to={to} title={label}>
                <Icon />
                {!collapsed && <span className="max-md:hidden">{label}</span>}
              </Link>
            </Button>
          ))}
        </nav>
        <div className="border-t border-border p-3">
          <Link
            to="/backoffice/versao"
            title={`Versão ${APP_VERSION} — ver changelog`}
            className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 transition-colors hover:bg-card ${
              pathname.startsWith("/backoffice/versao") ? "bg-card shadow-soft" : ""
            }`}
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold-soft font-display text-[10px] text-gold-deep">
              v
            </span>
            {!collapsed && (
              <span className="min-w-0 max-md:hidden">
                <span className="block text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Versão</span>
                <span className="block truncate text-sm font-medium">v{APP_VERSION}</span>
              </span>
            )}
          </Link>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between gap-3 border-b border-border bg-background/95 px-5 backdrop-blur">
          <div className="flex items-center gap-3">
            <Button size="icon" variant="ghost" onClick={() => setCollapsed(!collapsed)} aria-label="Alternar menu">
              {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
            </Button>
            <span className="text-sm text-muted-foreground">{current?.label ?? "Visão geral"}</span>
          </div>
          <div className="flex items-center gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-2.5 py-1.5 text-sm shadow-soft transition-colors hover:bg-secondary"
                >
                  <span className="flex size-8 items-center justify-center rounded-full bg-gold-soft font-medium text-gold-deep">
                    {initials}
                  </span>
                  <span className="hidden max-w-[10rem] truncate sm:inline">{displayName}</span>
                  <ChevronDown className="size-3.5 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <p className="text-sm font-medium">{displayName}</p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">{me.email ?? "Conta da equipa"}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/backoffice/perfil">
                    <UserRound />
                    O meu perfil
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/backoffice/preferencias">
                    <Bell />
                    Preferências
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={signout}>
                  <LogOut />
                  Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="outline" asChild>
              <Link to="/" target="_blank">
                Ver site
                <ExternalLink />
              </Link>
            </Button>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-5 py-9 sm:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
