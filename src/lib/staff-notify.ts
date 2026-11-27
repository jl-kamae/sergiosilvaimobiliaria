/** Notifica a equipa de novos pedidos do site (email se RESEND estiver configurado). */

export type StaffAlert = {
  subject: string;
  body: string;
  kind: "avaliacao" | "alerta_comprador" | "contacto" | "visita";
};

const DEFAULT_STAFF_EMAIL = "sergiojcsilva@hotmail.com";

export async function notifyStaff(alert: StaffAlert, toEmail?: string | null): Promise<{ emailed: boolean }> {
  const to =
    toEmail ||
    process.env["STAFF_NOTIFY_EMAIL"] ||
    process.env["NOTIFY_EMAIL"] ||
    DEFAULT_STAFF_EMAIL;
  const resendKey = process.env["RESEND_API_KEY"];
  if (!to) return { emailed: false };
  if (!resendKey) {
    console.info(`[staff-notify] ${alert.kind} para ${to} (sem RESEND_API_KEY): ${alert.subject}`);
    return { emailed: false };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Sérgio Silva Imobiliária <onboarding@resend.dev>",
        to: [to],
        subject: alert.subject,
        text: alert.body,
      }),
    });
    return { emailed: res.ok };
  } catch {
    return { emailed: false };
  }
}
