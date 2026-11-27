import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { BrandLockup } from "@/components/brand/brand-mark";
import { Button } from "@/components/ui/button";
import { SiteFooter } from "@/components/public/site-footer";

export const Route = createFileRoute("/blog/$slug")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.slug} — Blog · Sérgio Silva Imobiliária` },
      { name: "description", content: "Artigo da Sérgio Silva Imobiliária." },
      { property: "og:title", content: `${params.slug} — Blog` },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BlogPost,
});

function BlogPost() {
  const { slug } = Route.useParams();
  const { data, isPending } = useQuery({
    queryKey: ["public", "blog", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("title,content_md,excerpt,author,published_at,seo_title,seo_description")
        .eq("slug", slug)
        .eq("published", true)
        .maybeSingle();
      if (error) throw error;
      return data;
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
            <Link to="/blog">Todos os artigos</Link>
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
        <h1 className="font-display text-4xl">{isPending ? "A carregar…" : data?.title ?? "Artigo indisponível"}</h1>
        {data?.published_at && (
          <p className="mt-3 text-sm text-muted-foreground">
            {data.author ? `${data.author} · ` : ""}
            {new Date(data.published_at).toLocaleDateString("pt-PT")}
          </p>
        )}
        <p className="mt-8 whitespace-pre-wrap text-sm leading-8 text-muted-foreground">
          {data?.content_md || data?.excerpt || (!isPending ? "Este artigo ainda não está disponível." : "")}
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
