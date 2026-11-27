import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function assertStaff(supabase: import("@supabase/supabase-js").SupabaseClient<import("@/integrations/supabase/types").Database>) {
  const { data } = await supabase.rpc("is_staff");
  if (!data) throw new Error("Acesso reservado à equipa.");
}

export const getLeadCrm = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ leadId: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    await assertStaff(context.supabase);
    const [notes, tasks] = await Promise.all([
      context.supabase
        .from("lead_notes")
        .select("id,note,created_at,author_user_id,profiles!lead_notes_author_user_id_fkey(display_name)")
        .eq("lead_id", data.leadId)
        .order("created_at", { ascending: false }),
      context.supabase
        .from("lead_tasks")
        .select("id,title,due_date,done,assigned_user_id,created_at,profiles!lead_tasks_assigned_user_id_fkey(display_name)")
        .eq("lead_id", data.leadId)
        .order("created_at", { ascending: false }),
    ]);
    if (notes.error || tasks.error) throw new Error("Não foi possível carregar o histórico do contacto.");
    return {
      notes: (notes.data ?? []).map((n) => ({
        id: n.id,
        note: n.note,
        created_at: n.created_at,
        author_name: (n.profiles as { display_name?: string | null } | null)?.display_name ?? "Equipa",
      })),
      tasks: (tasks.data ?? []).map((t) => ({
        id: t.id,
        title: t.title,
        due_date: t.due_date,
        done: t.done,
        created_at: t.created_at,
        assignee_name: (t.profiles as { display_name?: string | null } | null)?.display_name ?? null,
      })),
    };
  });

export const addLeadNote = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      leadId: z.string().uuid(),
      kind: z.enum(["nota", "chamada", "reuniao"]),
      note: z.string().trim().min(1).max(4000),
    }),
  )
  .handler(async ({ context, data }) => {
    await assertStaff(context.supabase);
    const prefix = data.kind === "chamada" ? "[Chamada] " : data.kind === "reuniao" ? "[Reunião] " : "[Nota] ";
    const { error } = await context.supabase.from("lead_notes").insert({
      lead_id: data.leadId,
      author_user_id: context.userId,
      note: `${prefix}${data.note}`,
    });
    if (error) throw new Error("Não foi possível guardar a nota.");
    return { ok: true as const };
  });

export const addLeadTask = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      leadId: z.string().uuid(),
      title: z.string().trim().min(1).max(250),
      dueDate: z.string().datetime().nullable().optional(),
    }),
  )
  .handler(async ({ context, data }) => {
    await assertStaff(context.supabase);
    const { error } = await context.supabase.from("lead_tasks").insert({
      lead_id: data.leadId,
      title: data.title,
      due_date: data.dueDate ?? null,
      assigned_user_id: context.userId,
      done: false,
    });
    if (error) throw new Error("Não foi possível criar a tarefa.");
    return { ok: true as const };
  });

export const toggleLeadTask = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid(), done: z.boolean() }))
  .handler(async ({ context, data }) => {
    await assertStaff(context.supabase);
    const { error } = await context.supabase.from("lead_tasks").update({ done: data.done }).eq("id", data.id);
    if (error) throw new Error("Não foi possível actualizar a tarefa.");
    return { ok: true as const };
  });
