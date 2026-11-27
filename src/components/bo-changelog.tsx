import { Link } from "@tanstack/react-router";
import { GitCommitHorizontal, Mail, Sparkles } from "lucide-react";
import {
  APP_VERSION,
  changelog,
  itemTypeLabels,
  kindLabels,
  type ChangeKind,
} from "@/lib/changelog";

function kindTone(kind: ChangeKind) {
  if (kind === "major") return "border-foreground/20 bg-foreground text-background";
  if (kind === "minor") return "border-gold/40 bg-gold-soft text-gold-deep";
  return "border-border bg-secondary text-muted-foreground";
}

function itemTone(type: "feat" | "fix" | "improve") {
  if (type === "feat") return "text-gold-deep";
  if (type === "fix") return "text-foreground";
  return "text-muted-foreground";
}

export function BoChangelog() {
  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-md border border-border bg-[linear-gradient(135deg,var(--gold-soft)_0%,var(--background)_40%,var(--secondary)_100%)] px-6 py-10 shadow-soft sm:px-8">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(circle at 12% 18%, oklch(0.78 0.078 85 / 35%) 0, transparent 42%), radial-gradient(circle at 88% 8%, oklch(0.93 0.035 87 / 75%) 0, transparent 34%)",
          }}
        />
        <div className="relative max-w-2xl">
          <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-gold-deep">
            <Sparkles className="size-3.5" />
            Histórico do produto
          </p>
          <h1 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">Changelog</h1>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Versão atual <span className="font-medium text-foreground">v{APP_VERSION}</span>. Cada
            entrega fica registada com MAJOR, MINOR ou PATCH para perceber o impacto das mudanças.
          </p>
          <Link
            to="/backoffice/emails"
            className="mt-5 inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-xs font-medium shadow-soft transition-colors hover:bg-secondary"
          >
            <Mail className="size-3.5 text-gold-deep" />
            Ver templates de email
          </Link>
        </div>
        <div className="relative mt-8 grid gap-3 sm:grid-cols-3">
          {(Object.keys(kindLabels) as ChangeKind[]).map((kind) => (
            <div key={kind} className="rounded-md border border-border/70 bg-card/80 p-4 backdrop-blur">
              <p className={`inline-flex rounded-sm px-2 py-0.5 text-[11px] font-semibold tracking-wide ${kindTone(kind)}`}>
                {kindLabels[kind].label}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{kindLabels[kind].hint}</p>
            </div>
          ))}
        </div>
      </section>

      <ol className="relative space-y-6 before:absolute before:left-[1.15rem] before:top-3 before:bottom-3 before:w-px before:bg-border sm:before:left-[1.4rem]">
        {changelog.map((release) => {
          const date = new Date(`${release.date}T12:00:00`).toLocaleDateString("pt-PT", {
            day: "numeric",
            month: "long",
            year: "numeric",
          });
          return (
            <li key={release.version} className="relative pl-12 sm:pl-14">
              <span className="absolute left-2 top-5 flex size-7 items-center justify-center rounded-full border border-gold/50 bg-card text-gold-deep shadow-soft sm:left-2.5">
                <GitCommitHorizontal className="size-3.5" />
              </span>
              <article className="rounded-md border border-border bg-card p-5 shadow-soft sm:p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-sm px-2 py-0.5 text-[11px] font-semibold tracking-wide ${kindTone(release.kind)}`}>
                    {kindLabels[release.kind].label}
                  </span>
                  <span className="rounded-sm border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium">
                    v{release.version}
                  </span>
                  <span className="text-xs text-muted-foreground">{date}</span>
                </div>
                <h2 className="mt-4 font-display text-2xl leading-snug">{release.title}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{release.summary}</p>
                <ul className="mt-5 space-y-2.5">
                  {release.items.map((item) => (
                    <li key={`${release.version}-${item.text}`} className="flex gap-3 text-sm leading-relaxed">
                      <span className={`mt-0.5 w-20 shrink-0 text-[11px] font-semibold uppercase tracking-wide ${itemTone(item.type)}`}>
                        {itemTypeLabels[item.type]}
                      </span>
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
