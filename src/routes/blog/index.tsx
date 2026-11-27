import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { BrandLockup } from "@/components/brand/brand-mark";
import { Button } from "@/components/ui/button";
import { SiteFooter } from "@/components/public/site-footer";

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [
      { title: "Blog e guias — Sérgio Silva Imobiliária" },
      {
        name: "description",
        content: "Artigos e guias sobre o mercado imobiliário, com sede na Guarda e visão para todo o país.",
      },
      { property: "og:title", content: "Blog — Sérgio Silva Imobiliária" },
      { property: "og:description", content: "Guias para compradores e proprietários." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BlogIndex,
});

function BlogIndex() {
  const { data, isPending } = useQuery({
    queryKey: ["public", "blog"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("slug,title,excerpt,published_at,author")
        .eq("published", true)
        .order("published_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5 sm:px-8">
          <Link to="/">
            <BrandLockup className="flex items-center gap-3" />
          </Link>
          <Button variant="outline" asChild>
            <Link to="/">Voltar ao site</Link>
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
        <p className="text-xs uppercase tracking-wide text-gold-deep">Mercado e guias</p>
        <h1 className="mt-3 font-display text-4xl">Blog</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Ideias práticas para quem compra, vende ou investe — com o olhar de quem trabalha a partir da Guarda para
          todo o país.
        </p>
        <div className="mt-10 space-y-5">
          {isPending && <p className="text-sm text-muted-foreground">A carregar…</p>}
          {!isPending && (data?.length ?? 0) === 0 && (
            <p className="rounded-md border border-dashed border-border bg-paper p-8 text-sm text-muted-foreground">
              Em breve publicaremos guias e artigos. Entretanto, fale connosco para aconselhar o próximo passo.
            </p>
          )}
          {data?.map((post) => (
            <article key={post.slug} className="rounded-md border border-border bg-card p-5 shadow-soft">
              <h2 className="font-display text-2xl">
                <Link to="/blog/$slug" params={{ slug: post.slug }} className="hover:text-gold-deep">
                  {post.title}
                </Link>
              </h2>
              {post.excerpt && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{post.excerpt}</p>}
              <p className="mt-3 text-xs text-muted-foreground">
                {post.author ? `${post.author} · ` : ""}
                {post.published_at ? new Date(post.published_at).toLocaleDateString("pt-PT") : ""}
              </p>
            </article>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
