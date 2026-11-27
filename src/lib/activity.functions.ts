import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type ActivityItem = {
  id: number;
  action: string;
  entity: string | null;
  entity_id: string | null;
  created_at: string;
  user_id: string | null;
  user_name: string;
  user_avatar: string | null;
};

/** Histórico de actividade da equipa (admin vê tudo; restantes só a própria). */
export const getActivityFeed = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: staff } = await context.supabase.rpc("is_staff");
    if (!staff) throw new Error("Acesso reservado à equipa.");
    const { data: admin } = await context.supabase.rpc("is_admin");
    if (!admin) return { items: [] as ActivityItem[], isAdmin: false };

    const { data, error } = await context.supabase
      .from("audit_log")
      .select("id,action,entity,entity_id,created_at,user_id,profiles(display_name,avatar_url)")
      .order("created_at", { ascending: false })
      .limit(80);
    if (error) throw new Error("Não foi possível carregar a actividade.");

    const items: ActivityItem[] = (data ?? []).map((row) => {
      const profile = row.profiles as { display_name?: string | null; avatar_url?: string | null } | null;
      return {
        id: row.id,
        action: row.action,
        entity: row.entity,
        entity_id: row.entity_id,
        created_at: row.created_at,
        user_id: row.user_id,
        user_name: profile?.display_name?.trim() || "Equipa",
        user_avatar: profile?.avatar_url ?? null,
      };
    });

    return { items, isAdmin: true };
  });
