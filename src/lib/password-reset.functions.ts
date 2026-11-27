import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { passwordRecoveryEmail } from "@/lib/email-templates";

/**
 * Pedido de recuperação: tenta enviar email de marca (Resend).
 * Se não houver envio configurado, usa o Auth Lovable/Supabase (template em supabase/templates).
 */
export const requestPasswordReset = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      email: z.string().trim().email().max(200),
      redirectTo: z.string().url().max(500),
    }),
  )
  .handler(async ({ data }) => {
    const email = data.email.toLowerCase();
    const resendKey = process.env["RESEND_API_KEY"];

    if (resendKey) {
      try {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const link = await supabaseAdmin.auth.admin.generateLink({
          type: "recovery",
          email,
          options: { redirectTo: data.redirectTo },
        });
        const actionLink = link.data.properties?.action_link;
        if (actionLink && !link.error) {
          const template = passwordRecoveryEmail({ resetUrl: actionLink, email });
          const from =
            process.env["MAIL_FROM"] ||
            process.env["RESEND_FROM"] ||
            "Sérgio Silva Imobiliária <onboarding@resend.dev>";
          const res = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${resendKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              from,
              to: [email],
              subject: template.subject,
              html: template.html,
              text: template.text,
            }),
          });
          if (res.ok) return { ok: true as const, channel: "branded" as const };
        }
      } catch {
        /* fallback abaixo */
      }
    }

    const key = process.env["SUPABASE_PUBLISHABLE_KEY"] ?? process.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
    const url = process.env["SUPABASE_URL"] ?? process.env["VITE_SUPABASE_URL"];
    if (!key || !url) return { ok: true as const, channel: "none" as const };

    const client = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    await client.auth.resetPasswordForEmail(email, { redirectTo: data.redirectTo });
    return { ok: true as const, channel: "auth" as const };
  });
