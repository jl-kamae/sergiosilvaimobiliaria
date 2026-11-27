import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Building2,
  CalendarDays,
  Users,
  Sparkles,
  Clock3,
  MapPin,
} from "lucide-react";
import { BoPropertyCover } from "@/components/bo-property-cover";
import { pickPropertyCover, statusTone, type BoMedia } from "@/lib/bo-property-cover";
import { funnelStages } from "@/lib/property-ops";
import { ROLE_LABELS, type AppRole } from "@/lib/roles";
import { formatEuro } from "@/lib/valuation";
import { Button } from "@/components/ui/button";

type DashboardStats = {
  published: number;
  total: number;
  reserved: number;
  sold: number;
  draft: number;
  leadsNew: number;
  leadsTotal: number;
  visitsUpcoming: number;
  visitsTotal: number;
  funnel: Record<string, number>;
  recentLeads: {
    id: string;
    name: string;
    status: string;
    email: string | null;
    phone: string | null;
    source: string | null;
    created_at: string;
  }[];
  upcomingVisits: {
    id: string;
    scheduled_at: string;
    status: string;
    notes: string | null;
    properties: { title: string; reference: string } | null;
    leads: { name: string } | null;
  }[];
  spotlight: {
    id: string;
    title: string;
    reference: string;
    price: number;
    status: string;
    council: string | null;
    zone: string | null;
    rooms: string | null;
    property_type: string | null;
    property_media: BoMedia[] | null;
  }[];
};

type Me = {
  roles: AppRole[];
  profile: { display_name: string | null; job_title: string | null; avatar_url: string | null } | null;
};

export function BoDashboard({ me, stats }: { me: Me; stats: DashboardStats }) {
  const firstName = me.profile?.display_name?.split(" ")[0] ?? "equipa";
  const greeting = greetingForNow();
  const today = new Date().toLocaleDateString("pt-PT", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const portfolio = [
    { key: "publicado", label: "Publicados", value: stats.published, tone: "bg-gold" },
    { key: "reservado", label: "Reservados", value: stats.reserved, tone: "bg-foreground/70" },
    { key: "vendido", label: "Vendidos", value: stats.sold, tone: "bg-foreground" },
    { key: "rascunho", label: "Rascunhos", value: stats.draft, tone: "bg-gold-soft" },
  ];
  const portfolioMax = Math.max(...portfolio.map((p) => p.value), 1);
  const funnelActive = funnelStages.filter((s) => s.status !== "perdido");
  const funnelMax = Math.max(...funnelActive.map((s) => stats.funnel[s.status] ?? 0), 1);

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-md border border-border bg-[linear-gradient(135deg,var(--gold-soft)_0%,var(--background)_42%,var(--secondary)_100%)] px-6 py-8 shadow-soft sm:px-8">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 12% 20%, oklch(0.78 0.078 85 / 35%) 0, transparent 42%), radial-gradient(circle at 88% 10%, oklch(0.93 0.035 87 / 80%) 0, transparent 36%)",
          }}
        />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-700">
            <p className="text-xs uppercase tracking-[0.18em] text-gold-deep">Sérgio Silva Imobiliária</p>
            <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">
              {greeting}, {firstName}.
            </h1>
            <p className="mt-3 text-sm capitalize text-muted-foreground">{today}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {me.roles.length > 0
                ? `Papel${me.roles.length > 1 ? "s" : ""} nesta conta: ${me.roles
                    .map((role) => ROLE_LABELS[role])
                    .join(", ")}.`
                : "Ainda não tem um papel atribuído — peça a um administrador."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 motion-safe:animate-in motion-safe:fade-in motion-safe:delay-150 motion-safe:duration-700">
            <Button asChild className="bg-gold text-accent-foreground hover:bg-gold-soft">
              <Link to="/backoffice/imoveis">
                Ver imóveis
                <ArrowUpRight />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/backoffice/contactos">Contactos</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link to="/backoffice/agenda">Agenda</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          {
            label: "No mercado",
            value: stats.published,
            hint: `${stats.total} na carteira · ${stats.reserved} reservado${stats.reserved === 1 ? "" : "s"}`,
            icon: Building2,
            to: "/backoffice/imoveis" as const,
          },
          {
            label: "Novos contactos",
            value: stats.leadsNew,
            hint: `${stats.leadsTotal} no total · últimos 30 dias`,
            icon: Users,
            to: "/backoffice/contactos" as const,
          },
          {
            label: "Visitas à frente",
            value: stats.visitsUpcoming,
            hint: `${stats.visitsTotal} visitas registadas`,
            icon: CalendarDays,
            to: "/backoffice/agenda" as const,
          },
        ].map((metric, index) => (
          <Link
            key={metric.label}
            to={metric.to}
            className="group rounded-md border border-border bg-card p-5 shadow-soft transition-colors hover:border-gold/45 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-700"
            style={{ animationDelay: `${120 + index * 80}ms` }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">{metric.label}</p>
                <p className="mt-3 font-display text-5xl tracking-tight">{metric.value}</p>
                <p className="mt-3 text-xs text-muted-foreground">{metric.hint}</p>
              </div>
              <span className="rounded-md bg-gold-soft p-2.5 text-gold-deep transition-transform group-hover:-translate-y-0.5">
                <metric.icon className="size-4" />
              </span>
            </div>
          </Link>
        ))}
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-md border border-border bg-card p-5 shadow-soft sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-gold-deep">Carteira</p>
              <h2 className="mt-2 font-display text-2xl">Composição dos imóveis</h2>
            </div>
            <p className="text-sm text-muted-foreground">{stats.total} no total</p>
          </div>
          <div className="mt-6 space-y-4">
            {portfolio.map((item) => (
              <div key={item.key}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span>{item.label}</span>
                  <span className="font-medium tabular-nums">{item.value}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-secondary">
                  <div
                    className={`h-full rounded-full ${item.tone} transition-all duration-700`}
                    style={{ width: `${(item.value / portfolioMax) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-md border border-border bg-card p-5 shadow-soft sm:p-6">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-gold-deep">Funil</p>
              <h2 className="mt-2 font-display text-2xl">Contactos por fase</h2>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link to="/backoffice/contactos">
                Abrir
                <ArrowUpRight />
              </Link>
            </Button>
          </div>
          <ul className="mt-6 space-y-3">
            {funnelActive.map((stage) => {
              const value = stats.funnel[stage.status] ?? 0;
              return (
                <li key={stage.id} className="flex items-center gap-3">
                  <span className="w-28 shrink-0 truncate text-xs text-muted-foreground sm:w-32">{stage.label}</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-gold"
                      style={{ width: `${Math.max((value / funnelMax) * 100, value > 0 ? 6 : 0)}%` }}
                    />
                  </div>
                  <span className="w-6 text-right text-sm tabular-nums">{value}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wide text-gold-deep">Em destaque</p>
            <h2 className="mt-2 font-display text-2xl">Imóveis recentes</h2>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/backoffice/imoveis">Ver todos</Link>
          </Button>
        </div>
        {stats.spotlight.length === 0 ? (
          <p className="rounded-md border border-dashed border-border bg-paper p-8 text-center text-sm text-muted-foreground">
            Ainda sem imóveis para destacar.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {stats.spotlight.map((property) => {
              const cover = pickPropertyCover(property.property_media ?? []);
              const place = [property.zone, property.council].filter(Boolean).join(", ");
              return (
                <Link
                  key={property.id}
                  to="/backoffice/imoveis"
                  className="group overflow-hidden rounded-md border border-border bg-card shadow-soft transition-colors hover:border-gold/45"
                >
                  <BoPropertyCover cover={cover} title={property.title} />
                  <div className="space-y-2 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-sm px-2 py-0.5 text-[11px] capitalize ${statusTone[property.status] ?? "bg-secondary"}`}
                      >
                        {property.status}
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">{property.reference}</span>
                    </div>
                    <h3 className="font-display text-lg leading-snug group-hover:text-gold-deep">{property.title}</h3>
                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="size-3.5 text-gold-deep" />
                      <span className="truncate">{place || "Localização a definir"}</span>
                    </p>
                    <p className="font-display text-xl">{formatEuro(property.price)}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-md border border-border bg-card p-5 shadow-soft sm:p-6">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-gold-deep">Agenda</p>
              <h2 className="mt-2 font-display text-2xl">Próximas visitas</h2>
            </div>
            <Clock3 className="size-4 text-gold-deep" />
          </div>
          <div className="mt-5 space-y-3">
            {stats.upcomingVisits.length === 0 ? (
              <p className="rounded-md border border-dashed border-border bg-paper px-4 py-8 text-center text-sm text-muted-foreground">
                Sem visitas agendadas.
              </p>
            ) : (
              stats.upcomingVisits.map((visit) => (
                <Link
                  key={visit.id}
                  to="/backoffice/agenda"
                  className="flex gap-4 rounded-md border border-border bg-paper p-3 transition-colors hover:border-gold/40"
                >
                  <div className="flex w-14 shrink-0 flex-col items-center justify-center rounded-md bg-gold-soft px-2 py-2 text-center">
                    <span className="text-[10px] uppercase text-gold-deep">
                      {new Date(visit.scheduled_at).toLocaleDateString("pt-PT", { month: "short" })}
                    </span>
                    <span className="font-display text-xl leading-none">
                      {new Date(visit.scheduled_at).getDate()}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {visit.properties?.title ?? "Visita"}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {new Date(visit.scheduled_at).toLocaleTimeString("pt-PT", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      {visit.leads?.name ? ` · ${visit.leads.name}` : ""}
                    </p>
                    <p className="mt-1 text-[11px] capitalize text-muted-foreground">{visit.status}</p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="rounded-md border border-border bg-card p-5 shadow-soft sm:p-6">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-gold-deep">Contactos</p>
              <h2 className="mt-2 font-display text-2xl">Chegadas recentes</h2>
            </div>
            <Sparkles className="size-4 text-gold-deep" />
          </div>
          <div className="mt-5 space-y-3">
            {stats.recentLeads.length === 0 ? (
              <p className="rounded-md border border-dashed border-border bg-paper px-4 py-8 text-center text-sm text-muted-foreground">
                Ainda sem contactos.
              </p>
            ) : (
              stats.recentLeads.map((lead) => {
                const stage = funnelStages.find((s) => s.status === lead.status)?.label ?? lead.status;
                return (
                  <Link
                    key={lead.id}
                    to="/backoffice/contactos"
                    className="flex items-center justify-between gap-3 rounded-md border border-border bg-paper p-3 transition-colors hover:border-gold/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{lead.name}</p>
                      <p className="mt-1 truncate text-xs text-muted-foreground">
                        {lead.email || lead.phone || lead.source || "Sem contacto"}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-[11px] text-muted-foreground">{stage}</p>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {new Date(lead.created_at).toLocaleDateString("pt-PT")}
                      </p>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function greetingForNow() {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      hour: "numeric",
      hour12: false,
      timeZone: "Europe/Lisbon",
    }).format(new Date()),
  );
  if (hour < 12) return "Bom dia";
  if (hour < 19) return "Boa tarde";
  return "Boa noite";
}
