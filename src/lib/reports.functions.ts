import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { funnelStages } from "@/lib/property-ops";

const sourceLabels: Record<string, string> = {
  formulario: "Site / formulário",
  telefone: "Telefone",
  email: "Email",
  whatsapp: "WhatsApp",
  redes_sociais: "Redes sociais",
  chat_ia: "Chat IA",
  outro: "Outro",
};

export const getBoReports = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: staff } = await context.supabase.rpc("is_staff");
    if (!staff) throw new Error("Acesso reservado à equipa.");

    const [leads, priceCuts] = await Promise.all([
      context.supabase.from("leads").select("id,status,source,created_at"),
      context.supabase
        .from("property_price_history")
        .select("id,price,previous_price,changed_at,properties(title,reference)")
        .order("changed_at", { ascending: false })
        .limit(10),
    ]);
    if (leads.error) throw new Error("Não foi possível carregar os relatórios.");

    const bySourceMap = new Map<string, number>();
    const byStatusMap = new Map<string, number>();
    for (const lead of leads.data ?? []) {
      bySourceMap.set(lead.source, (bySourceMap.get(lead.source) ?? 0) + 1);
      byStatusMap.set(lead.status, (byStatusMap.get(lead.status) ?? 0) + 1);
    }

    const total = leads.data?.length ?? 0;
    const closed = byStatusMap.get("fechado") ?? 0;
    const lost = byStatusMap.get("perdido") ?? 0;
    const decided = closed + lost;
    const conversionRate = total > 0 ? Math.round((closed / total) * 1000) / 10 : 0;
    const winRate = decided > 0 ? Math.round((closed / decided) * 1000) / 10 : 0;

    return {
      total,
      closed,
      lost,
      conversionRate,
      winRate,
      bySource: [...bySourceMap.entries()]
        .map(([source, count]) => ({ source, label: sourceLabels[source] ?? source, count }))
        .sort((a, b) => b.count - a.count),
      byStatus: funnelStages.map((stage) => ({
        status: stage.status,
        label: stage.label,
        count: byStatusMap.get(stage.status) ?? 0,
      })),
      recentPriceCuts: (priceCuts.data ?? []).map((row) => ({
        id: row.id,
        price: Number(row.price),
        previous_price: row.previous_price == null ? null : Number(row.previous_price),
        changed_at: row.changed_at,
        title: (row.properties as { title?: string; reference?: string } | null)?.title ?? "Imóvel",
        reference: (row.properties as { title?: string; reference?: string } | null)?.reference ?? "",
      })),
    };
  });
