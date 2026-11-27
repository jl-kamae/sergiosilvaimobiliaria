import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { canAddTeamMember } from "@/lib/roles";
import type { SupabaseClient } from "@supabase/supabase-js";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";

type Ctx = { supabase: SupabaseClient<Database>; userId: string };

const ROLE_VALUES = ["admin", "gestor", "agente", "marketing"] as const;

async function readRoles({ supabase, userId }: Ctx) {
  const { data } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  return (data ?? []).map((row) => row.role as (typeof ROLE_VALUES)[number]);
}

async function assertAdmin(ctx: Ctx) {
  const roles = await readRoles(ctx);
  if (!roles.includes("admin")) {
    throw new Error("Apenas um administrador pode fazer esta alteração.");
  }
}

export const getStaffIdentity = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const roles = await readRoles(context);

    const { data: profile } = await context.supabase
      .from("profiles")
      .select("display_name, job_title, avatar_url, phone")
      .eq("id", context.userId)
      .maybeSingle();

    const claim = context.claims["email"];
    const email = typeof claim === "string" ? claim : null;

    return {
      userId: context.userId,
      email,
      roles,
      profile: profile ?? null,
    };
  });

export const getDashboardStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdminOrStaff(context);

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const now = new Date().toISOString();

    const [
      published,
      total,
      reserved,
      sold,
      draft,
      leadsNew,
      leadsTotal,
      visitsUpcoming,
      visitsTotal,
      leadStatuses,
      recentLeads,
      upcomingVisits,
      spotlight,
    ] = await Promise.all([
      context.supabase
        .from("properties")
        .select("id", { count: "exact", head: true })
        .eq("status", "publicado"),
      context.supabase.from("properties").select("id", { count: "exact", head: true }),
      context.supabase
        .from("properties")
        .select("id", { count: "exact", head: true })
        .eq("status", "reservado"),
      context.supabase
        .from("properties")
        .select("id", { count: "exact", head: true })
        .eq("status", "vendido"),
      context.supabase
        .from("properties")
        .select("id", { count: "exact", head: true })
        .eq("status", "rascunho"),
      context.supabase
        .from("leads")
        .select("id", { count: "exact", head: true })
        .gte("created_at", thirtyDaysAgo),
      context.supabase.from("leads").select("id", { count: "exact", head: true }),
      context.supabase
        .from("visits")
        .select("id", { count: "exact", head: true })
        .gte("scheduled_at", now)
        .in("status", ["pendente", "confirmada"]),
      context.supabase.from("visits").select("id", { count: "exact", head: true }),
      context.supabase.from("leads").select("status"),
      context.supabase
        .from("leads")
        .select("id,name,status,email,phone,source,created_at")
        .order("created_at", { ascending: false })
        .limit(5),
      context.supabase
        .from("visits")
        .select("id,scheduled_at,status,notes,properties(title,reference),leads(name)")
        .gte("scheduled_at", now)
        .in("status", ["pendente", "confirmada"])
        .order("scheduled_at", { ascending: true })
        .limit(4),
      context.supabase
        .from("properties")
        .select(
          "id,title,reference,price,status,council,zone,rooms,property_type,property_media(id,url,caption,kind,is_primary,sort_order)",
        )
        .in("status", ["publicado", "reservado", "rascunho"])
        .order("updated_at", { ascending: false })
        .limit(3),
    ]);

    const funnel: Record<string, number> = {};
    for (const row of leadStatuses.data ?? []) {
      funnel[row.status] = (funnel[row.status] ?? 0) + 1;
    }

    return {
      published: published.count ?? 0,
      total: total.count ?? 0,
      reserved: reserved.count ?? 0,
      sold: sold.count ?? 0,
      draft: draft.count ?? 0,
      leadsNew: leadsNew.count ?? 0,
      leadsTotal: leadsTotal.count ?? 0,
      visitsUpcoming: visitsUpcoming.count ?? 0,
      visitsTotal: visitsTotal.count ?? 0,
      funnel,
      recentLeads: recentLeads.data ?? [],
      upcomingVisits: upcomingVisits.data ?? [],
      spotlight: spotlight.data ?? [],
    };
  });

async function assertAdminOrStaff(ctx: Ctx) {
  const roles = await readRoles(ctx);
  if (roles.length === 0) {
    throw new Error("Esta conta ainda não faz parte da equipa.");
  }
}

export const listStaffDirectory = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);

    const { data: profiles } = await context.supabase
      .from("profiles")
      .select("id, display_name, job_title, avatar_url")
      .order("created_at", { ascending: true });

    const { data: roles } = await context.supabase.from("user_roles").select("user_id, role");

    return (profiles ?? []).map((profile) => ({
      userId: profile.id,
      displayName: profile.display_name,
      jobTitle: profile.job_title,
      avatarUrl: profile.avatar_url,
      roles: (roles ?? [])
        .filter((row) => row.user_id === profile.id)
        .map((row) => row.role as (typeof ROLE_VALUES)[number]),
    }));
  });

export const setStaffRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ userId: z.string().uuid(), role: z.enum(ROLE_VALUES) }))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);

    const { data: members } = await context.supabase.from("user_roles").select("user_id");
    const memberIds = new Set((members ?? []).map((member) => member.user_id));
    if (!canAddTeamMember([...memberIds], data.userId)) {
      throw new Error("A equipa pode ter no máximo 3 pessoas.");
    }

    const { error } = await context.supabase
      .from("user_roles")
      .insert({ user_id: data.userId, role: data.role });
    if (error) throw new Error("Não foi possível atribuir essa função.");

    await context.supabase.from("audit_log").insert({
      user_id: context.userId,
      action: "funcao.atribuida",
      entity: "user_roles",
      entity_id: data.userId,
      meta: { role: data.role },
    });

    return { ok: true };
  });

export const removeStaffRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ userId: z.string().uuid(), role: z.enum(ROLE_VALUES) }))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);

    if (data.role === "admin") {
      const { data: admins } = await context.supabase
        .from("user_roles")
        .select("id")
        .eq("role", "admin");
      if ((admins?.length ?? 0) <= 1) {
        throw new Error("Tem de existir pelo menos um administrador.");
      }
    }

    const { error } = await context.supabase
      .from("user_roles")
      .delete()
      .eq("user_id", data.userId)
      .eq("role", data.role);
    if (error) throw new Error("Não foi possível remover essa função.");

    await context.supabase.from("audit_log").insert({
      user_id: context.userId,
      action: "funcao.removida",
      entity: "user_roles",
      entity_id: data.userId,
      meta: { role: data.role },
    });

    return { ok: true };
  });

export const createStaffAccount = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({name:z.string().min(1).max(200),email:z.string().email(),password:z.string().min(8).max(200),role:z.enum(ROLE_VALUES)})).handler(async({context,data})=>{
 await assertAdmin(context);
 const {data:roles}=await context.supabase.from('user_roles').select('user_id');if(new Set((roles??[]).map(r=>r.user_id)).size>=3)throw new Error('A equipa pode ter no máximo 3 pessoas.');
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {data:created,error}=await supabaseAdmin.auth.admin.createUser({email:data.email,password:data.password,email_confirm:true,user_metadata:{display_name:data.name}});
 if(error||!created.user)throw new Error('Não foi possível adicionar a conta. Verifique se já existe.');
 const {error:roleError}=await context.supabase.from('user_roles').insert({user_id:created.user.id,role:data.role});if(roleError){await supabaseAdmin.auth.admin.deleteUser(created.user.id);throw new Error('Não foi possível atribuir o acesso.');}
 await context.supabase.from('audit_log').insert({user_id:context.userId,action:'equipa.adicionada',entity:'user_roles',entity_id:created.user.id});return {ok:true};
});

export const deleteStaffAccount=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({userId:z.string().uuid()})).handler(async({context,data})=>{
 await assertAdmin(context);if(data.userId===context.userId)throw new Error('Não pode remover a sua própria conta.');
 const {data:admins}=await context.supabase.from('user_roles').select('user_id').eq('role','admin');if(admins?.some(a=>a.user_id===data.userId)&&admins.length<=1)throw new Error('Tem de existir um administrador.');
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');const {error}=await supabaseAdmin.auth.admin.deleteUser(data.userId);if(error)throw new Error('Não foi possível remover a conta.');
 await context.supabase.from('audit_log').insert({user_id:context.userId,action:'equipa.removida',entity:'user_roles',entity_id:data.userId});return {ok:true};
});
