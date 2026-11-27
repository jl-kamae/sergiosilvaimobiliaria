import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { deleteTestimonial, listTestimonials, saveTestimonial } from "@/lib/testimonials.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const options = queryOptions({
  queryKey: ["bo", "testemunhos"],
  queryFn: () => listTestimonials(),
});

export const Route = createFileRoute("/_authenticated/backoffice/testemunhos")({
  head: () => ({
    meta: [
      { title: "Testemunhos — Sérgio Silva Imobiliária" },
      { name: "description", content: "Gestão de depoimentos e casos de sucesso." },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(options);
  },
  component: TestimonialsPage,
});

function TestimonialsPage() {
  const { data } = useSuspenseQuery(options);
  const cache = useQueryClient();
  const save = useServerFn(saveTestimonial);
  const remove = useServerFn(deleteTestimonial);
  const [author, setAuthor] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [quote, setQuote] = useState("");
  const [rating, setRating] = useState(5);
  const [published, setPublished] = useState(true);

  const create = useMutation({
    mutationFn: async () => {
      await save({
        data: {
          author,
          job_title: jobTitle || null,
          quote,
          rating,
          published,
          sort_order: 0,
        },
      });
    },
    onSuccess: () => {
      toast.success("Testemunho guardado.");
      setAuthor("");
      setJobTitle("");
      setQuote("");
      setRating(5);
      setPublished(true);
      void cache.invalidateQueries({ queryKey: ["bo", "testemunhos"] });
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <div className="space-y-10">
      <div>
        <p className="text-xs uppercase text-gold-deep">Prova social</p>
        <h1 className="mt-2 text-4xl">Testemunhos e casos de sucesso</h1>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
          Publique depoimentos no site e acompanhe imóveis com o selo «Vendido» na montra pública.
        </p>
      </div>

      <section className="rounded-md border border-border bg-card p-5 shadow-soft sm:p-6">
        <h2 className="font-display text-2xl">Novo testemunho</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Nome</Label>
            <Input value={author} onChange={(e) => setAuthor(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Contexto (opcional)</Label>
            <Input
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="Ex.: Vendeu T3 em Aveiro"
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Depoimento</Label>
            <Textarea value={quote} onChange={(e) => setQuote(e.target.value)} rows={4} />
          </div>
          <div className="space-y-2">
            <Label>Classificação</Label>
            <select
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} estrelas
                </option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-3 self-end text-sm">
            <input
              type="checkbox"
              className="size-4 accent-[var(--gold-deep)]"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
            />
            Publicado no site
          </label>
        </div>
        <Button
          className="mt-5"
          disabled={!author.trim() || !quote.trim() || create.isPending}
          onClick={() => create.mutate()}
        >
          <Plus />
          Guardar testemunho
        </Button>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl">Depoimentos</h2>
        {data.testimonials.length === 0 ? (
          <p className="text-sm text-muted-foreground">Ainda sem testemunhos.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {data.testimonials.map((item) => (
              <article key={item.id} className="rounded-md border border-border bg-card p-4 shadow-soft">
                <p className="text-sm leading-relaxed text-muted-foreground">“{item.quote}”</p>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">{item.author}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.published ? "Publicado" : "Rascunho"} · {item.rating}/5
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() =>
                      void remove({ data: { id: item.id } })
                        .then(() => {
                          toast.success("Removido.");
                          void cache.invalidateQueries({ queryKey: ["bo", "testemunhos"] });
                        })
                        .catch((e: Error) => toast.error(e.message))
                    }
                  >
                    <Trash2 />
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl">Selo «Vendido»</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Imóveis com estado vendido aparecem na montra pública de casos de sucesso.
          </p>
        </div>
        {data.sold.length === 0 ? (
          <p className="text-sm text-muted-foreground">Ainda sem imóveis marcados como vendidos.</p>
        ) : (
          <ul className="space-y-2">
            {data.sold.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-paper px-4 py-3 text-sm"
              >
                <span>
                  <span className="font-medium">{item.title}</span>
                  <span className="text-muted-foreground">
                    {" "}
                    · {item.reference}
                    {item.council ? ` · ${item.council}` : ""}
                  </span>
                </span>
                <span className="rounded-sm bg-foreground px-2 py-0.5 text-[11px] text-background">Vendido</span>
              </li>
            ))}
          </ul>
        )}
        <p className="text-xs text-muted-foreground">
          Para destacar um imóvel, altere o estado para «vendido» na ficha do imóvel.
        </p>
      </section>
    </div>
  );
}
