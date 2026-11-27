import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

/** Download privado de documentos do imóvel (só equipa autenticada). */
export const Route = createFileRoute("/api/staff/documents/$id")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        if (!/^[0-9a-f-]{36}$/i.test(params.id)) return new Response("Indisponível", { status: 404 });
        const auth = request.headers.get("Authorization");
        if (!auth?.startsWith("Bearer ")) return new Response("Não autenticado", { status: 401 });
        const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
        const url = process.env["SUPABASE_URL"];
        if (!key || !url) return new Response("Indisponível", { status: 503 });
        const client = createClient<Database>(url, key, {
          global: { headers: { Authorization: auth } },
          auth: { persistSession: false, autoRefreshToken: false },
        });
        const { data: staff } = await client.rpc("is_staff");
        if (!staff) return new Response("Acesso reservado", { status: 403 });
        const { data: media } = await client
          .from("property_media")
          .select("caption,kind,properties(owner_user_id)")
          .eq("id", params.id)
          .maybeSingle();
        if (!media || media.kind !== "documento" || typeof media.caption !== "string") {
          return new Response("Indisponível", { status: 404 });
        }
        if (!/^[0-9a-f-]{36}\/docs\/[0-9a-f-]+\.(pdf|jpg|png|webp)$/i.test(media.caption)) {
          return new Response("Indisponível", { status: 404 });
        }
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: blob, error } = await supabaseAdmin.storage.from("property-photos").download(media.caption);
        if (error || !blob) return new Response("Indisponível", { status: 404 });
        const type = media.caption.endsWith(".pdf")
          ? "application/pdf"
          : media.caption.endsWith(".png")
            ? "image/png"
            : media.caption.endsWith(".webp")
              ? "image/webp"
              : "image/jpeg";
        return new Response(blob, {
          headers: {
            "Content-Type": type,
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff",
            "Content-Disposition": `attachment; filename="${params.id}.${media.caption.split(".").pop()}"`,
          },
        });
      },
    },
  },
});
