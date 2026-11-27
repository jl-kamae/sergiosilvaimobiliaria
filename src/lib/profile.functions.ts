import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { defaultStaffPreferences, parseStaffPreferences } from "@/lib/staff-preferences";

const profileSchema = z.object({
  display_name: z.string().trim().min(2).max(120),
  job_title: z.string().trim().max(120).optional().default(""),
  phone: z.string().trim().max(40).optional().default(""),
});

const preferencesSchema = z.object({
  email_leads: z.boolean(),
  email_visits: z.boolean(),
  email_digest: z.boolean(),
  compact_lists: z.boolean(),
  sound_alerts: z.boolean(),
});

const passwordSchema = z
  .object({
    password: z.string().min(8).max(72),
    confirm: z.string().min(8).max(72),
  })
  .refine((v) => v.password === v.confirm, { message: "As palavras-passe não coincidem.", path: ["confirm"] });

/** Perfil + preferências do utilizador autenticado. */
export const getMyAccount = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: profile } = await context.supabase
      .from("profiles")
      .select("display_name, job_title, avatar_url, phone, updated_at")
      .eq("id", context.userId)
      .maybeSingle();

    const { data: auth } = await context.supabase.auth.getUser();
    const meta = auth.user?.user_metadata ?? {};
    const prefs = parseStaffPreferences(meta["bo_prefs"] ?? defaultStaffPreferences);
    const claim = context.claims["email"];
    const email = typeof claim === "string" ? claim : (auth.user?.email ?? null);

    return {
      userId: context.userId,
      email,
      profile: profile ?? null,
      preferences: prefs,
    };
  });

export const updateMyProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(profileSchema)
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase
      .from("profiles")
      .update({
        display_name: data.display_name,
        job_title: data.job_title || null,
        phone: data.phone || null,
      })
      .eq("id", context.userId);
    if (error) throw new Error("Não foi possível guardar o perfil.");
    await context.supabase.from("audit_log").insert({
      user_id: context.userId,
      action: "perfil.atualizado",
      entity: "perfil",
      entity_id: context.userId,
    });
    return { ok: true as const };
  });

export const updateMyPreferences = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(preferencesSchema)
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.auth.updateUser({
      data: { bo_prefs: data },
    });
    if (error) throw new Error("Não foi possível guardar as preferências.");
    await context.supabase.from("audit_log").insert({
      user_id: context.userId,
      action: "perfil.preferencias",
      entity: "perfil",
      entity_id: context.userId,
      meta: data,
    });
    return { ok: true as const, preferences: data };
  });

export const updateMyPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(passwordSchema)
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.auth.updateUser({ password: data.password });
    if (error) throw new Error("Não foi possível atualizar a palavra-passe.");
    await context.supabase.from("audit_log").insert({
      user_id: context.userId,
      action: "perfil.password",
      entity: "perfil",
      entity_id: context.userId,
    });
    return { ok: true as const };
  });
