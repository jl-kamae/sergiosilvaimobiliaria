import { createFileRoute } from "@tanstack/react-router";
import { infiniteQueryOptions, useSuspenseInfiniteQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Activity } from "lucide-react";
import { getActivityFeed } from "@/lib/activity.functions";
import { initialsFromName, labelForAction, labelForEntity } from "@/lib/activity-labels";

const activityOptions = infiniteQueryOptions({
  queryKey: ["bo", "atividade"],
  initialPageParam: 0,
  queryFn: ({ pageParam }) => getActivityFeed({ data: { offset: pageParam } }),
  getNextPageParam: (last, pages) => (last.hasMore ? pages.reduce((n, p) => n + p.items.length, 0) : undefined),
});

export const Route = createFileRoute("/_authenticated/backoffice/atividade")({
  head: () => ({
    meta: [
      { title: "Atividade — Sérgio Silva Imobiliária" },
      { name: "description", content: "Histórico de acções da equipa." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Atividade — Sérgio Silva Imobiliária" },
      { property: "og:description", content: "Histórico de acções da equipa." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureInfiniteQueryData(activityOptions);
  },
  component: ActivityPage,
});

function ActivityPage() {
  const query = useSuspenseInfiniteQuery(activityOptions);
  const data = {
    isAdmin: query.data.pages[0]?.isAdmin ?? false,
    items: query.data.pages.flatMap((p) => p.items),
  };
  const groups = groupByDay(data.items);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase text-gold-deep">Equipa</p>
          <h1 className="mt-2 text-4xl">Atividade recente</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
            O que a equipa fez no backoffice — com o nome de quem registou cada acção.
          </p>
        </div>
        {data.isAdmin && (
          <div className="rounded-md border border-border bg-paper px-4 py-3 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{data.items.length}</span> registos carregados
          </div>
        )}
      </div>

      {!data.isAdmin ? (
        <div className="rounded-md border border-dashed border-border bg-paper px-6 py-16 text-center">
          <Activity className="mx-auto size-8 text-gold-deep" strokeWidth={1.4} />
          <p className="mt-4 text-lg">Histórico reservado ao administrador.</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Peça a um administrador se precisar de consultar a actividade completa da equipa.
          </p>
        </div>
      ) : data.items.length === 0 ? (
        <div className="rounded-md border border-dashed border-border bg-paper px-6 py-16 text-center">
          <Activity className="mx-auto size-8 text-gold-deep" strokeWidth={1.4} />
          <p className="mt-4 text-lg">Ainda sem actividade para mostrar.</p>
          <p className="mt-2 text-sm text-muted-foreground">As acções da equipa aparecem aqui à medida que forem feitas.</p>
        </div>
      ) : (
        <div className="space-y-10">
          {groups.map((group) => (
            <section key={group.key}>
              <h2 className="mb-4 text-xs font-medium uppercase tracking-wide text-gold-deep">{group.label}</h2>
              <ol className="relative space-y-4 border-l border-border pl-6">
                {group.items.map((item) => (
                  <li key={item.id} className="relative">
                    <span className="absolute -left-[1.55rem] top-5 size-2.5 rounded-full bg-gold ring-4 ring-background" />
                    <article className="rounded-md border border-border bg-card p-4 shadow-soft transition-colors hover:border-gold/40">
                      <div className="flex flex-wrap items-start gap-4">
                        <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gold-soft text-sm font-medium text-accent-foreground">
                          {item.user_avatar ? (
                            <img src={item.user_avatar} alt="" className="size-full object-cover" />
                          ) : (
                            initialsFromName(item.user_name)
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <p className="font-medium">
                              <span className="text-foreground">{item.user_name}</span>
                              <span className="text-muted-foreground"> · {labelForAction(item.action)}</span>
                            </p>
                            <time className="text-xs text-muted-foreground" dateTime={item.created_at}>
                              {new Date(item.created_at).toLocaleTimeString("pt-PT", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </time>
                          </div>
                          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <span className="rounded-sm bg-secondary px-2 py-1 text-secondary-foreground">
                              {labelForEntity(item.entity)}
                            </span>
                            {item.entity_id && (
                              <span className="truncate font-mono text-[11px] opacity-70">{item.entity_id}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  </li>
                ))}
              </ol>
            </section>
          ))}
          {query.hasNextPage && (
            <div className="flex justify-center">
              <Button variant="outline" disabled={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}>
                {query.isFetchingNextPage ? "A carregar…" : "Carregar mais"}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function groupByDay<T extends { created_at: string }>(items: T[]) {
  const map = new Map<string, { key: string; label: string; items: T[] }>();
  for (const item of items) {
    const date = new Date(item.created_at);
    const key = date.toISOString().slice(0, 10);
    const label = date.toLocaleDateString("pt-PT", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    const group = map.get(key) ?? { key, label, items: [] };
    group.items.push(item);
    map.set(key, group);
  }
  return [...map.values()];
}
