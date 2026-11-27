import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getPropertyPriceHistory = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ propertyId: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    const { data: staff } = await context.supabase.rpc("is_staff");
    if (!staff) throw new Error("Acesso reservado à equipa.");
    const { data: rows, error } = await context.supabase
      .from("property_price_history")
      .select("id,price,previous_price,changed_at,changed_by,profiles!property_price_history_changed_by_fkey(display_name)")
      .eq("property_id", data.propertyId)
      .order("changed_at", { ascending: false })
      .limit(20);
    if (error) throw new Error("Não foi possível carregar o histórico de preços.");
    return {
      items: (rows ?? []).map((row) => ({
        id: row.id,
        price: Number(row.price),
        previous_price: row.previous_price == null ? null : Number(row.previous_price),
        changed_at: row.changed_at,
        author: (row.profiles as { display_name?: string | null } | null)?.display_name ?? "Equipa",
      })),
    };
  });
