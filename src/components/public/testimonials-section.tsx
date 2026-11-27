import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getSoldShowcase } from "@/lib/sold-showcase.functions";
import exterior from "@/assets/casa-exterior.jpg.asset.json";
import { useLocale } from "@/components/public/locale-provider";

export function TestimonialsSection({
  showTestimonials = true,
  showSold = true,
}: {
  showTestimonials?: boolean;
  showSold?: boolean;
}) {
  const { t } = useLocale();
  const testimonials = useQuery({
    queryKey: ["public", "testimonials"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("testimonials")
        .select("id,author,job_title,quote,rating")
        .eq("published", true)
        .order("sort_order")
        .limit(6);
      if (error) throw error;
      return data ?? [];
    },
    enabled: showTestimonials,
  });

  const sold = useQuery({
    queryKey: ["public", "sold-showcase"],
    queryFn: () => getSoldShowcase(),
    enabled: showSold,
  });

  const quotes = showTestimonials ? (testimonials.data ?? []) : [];
  const soldItems = showSold ? (sold.data?.items ?? []) : [];
  if (quotes.length === 0 && soldItems.length === 0) return null;

  return (
    <section className="border-y border-border bg-paper px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-6xl space-y-14">
        {quotes.length > 0 && (
          <div>
            <p className="text-xs font-medium uppercase text-gold-deep">{t("testimonials.kicker")}</p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl">{t("testimonials.title")}</h2>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {quotes.map((item) => (
                <blockquote key={item.id} className="rounded-md border border-border bg-card p-5 shadow-soft">
                  <p className="text-sm leading-7 text-muted-foreground">“{item.quote}”</p>
                  <footer className="mt-5">
                    <p className="text-sm font-medium">{item.author}</p>
                    {item.job_title && <p className="mt-1 text-xs text-muted-foreground">{item.job_title}</p>}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        )}

        {soldItems.length > 0 && (
          <div>
            <p className="text-xs font-medium uppercase text-gold-deep">{t("sold.kicker")}</p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl">{t("sold.title")}</h2>
            <p className="mt-3 max-w-xl text-sm text-muted-foreground">{t("sold.text")}</p>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {soldItems.map((item) => (
                <article key={item.id} className="overflow-hidden rounded-md border border-border bg-card">
                  <div className="relative aspect-[4/3] bg-secondary">
                    <img
                      src={item.image ?? exterior.url}
                      alt=""
                      className="size-full object-cover opacity-90"
                      loading="lazy"
                    />
                    <span className="absolute left-3 top-3 rounded-sm bg-foreground px-2.5 py-1 text-[11px] text-background">
                      {t("property.sold")}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-display text-lg leading-snug">{item.title}</h3>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {[item.zone, item.council].filter(Boolean).join(", ") || "Portugal"} · {item.rooms}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
