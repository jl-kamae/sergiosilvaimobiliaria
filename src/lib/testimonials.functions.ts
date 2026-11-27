import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function assertStaff(supabase: import("@supabase/supabase-js").SupabaseClient<import("@/integrations/supabase/types").Database>) {
  const { data } = await supabase.rpc("is_staff");
  if (!data) throw new Error("Acesso reservado à equipa.");
}

export const listTestimonials = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertStaff(context.supabase);
    const [testimonials, sold] = await Promise.all([
      context.supabase.from("testimonials").select("*").order("sort_order").order("created_at", { ascending: false }),
      context.supabase
        .from("properties")
        .select("id,title,reference,council,zone,status,updated_at")
        .eq("status", "vendido")
        .order("updated_at", { ascending: false })
        .limit(12),
    ]);
    if (testimonials.error) throw new Error("Não foi possível carregar testemunhos.");
    return { testimonials: testimonials.data ?? [], sold: sold.data ?? [] };
  });

export const saveTestimonial = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      id: z.string().uuid().optional(),
      author: z.string().trim().min(1).max(120),
      job_title: z.string().trim().max(120).nullable().optional(),
      quote: z.string().trim().min(1).max(2000),
      rating: z.number().int().min(1).max(5).default(5),
      published: z.boolean().default(true),
      sort_order: z.number().int().default(0),
    }),
  )
  .handler(async ({ context, data }) => {
    await assertStaff(context.supabase);
    const payload = {
      author: data.author,
      job_title: data.job_title ?? null,
      quote: data.quote,
      rating: data.rating,
      published: data.published,
      sort_order: data.sort_order,
    };
    const result = data.id
      ? await context.supabase.from("testimonials").update(payload).eq("id", data.id).select("id").single()
      : await context.supabase.from("testimonials").insert(payload).select("id").single();
    if (result.error) throw new Error("Não foi possível guardar o testemunho.");
    return { id: result.data.id };
  });

export const deleteTestimonial = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    await assertStaff(context.supabase);
    const { error } = await context.supabase.from("testimonials").delete().eq("id", data.id);
    if (error) throw new Error("Não foi possível remover o testemunho.");
    return { ok: true as const };
  });

export const markPropertySold = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    await assertStaff(context.supabase);
    const { error } = await context.supabase.from("properties").update({ status: "vendido" }).eq("id", data.id);
    if (error) throw new Error("Não foi possível marcar como vendido.");
    return { ok: true as const };
  });
