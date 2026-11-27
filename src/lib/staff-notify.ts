/** Envio de emails da imobiliária (Resend) — alertas à equipa e confirmações ao cliente. */

import { clientConfirmationEmail, staffAlertEmail, type EmailKind } from "@/lib/email-templates";

export type StaffAlert = {
  subject: string;
  body: string;
  kind: EmailKind;
  leadName?: string;
};

const DEFAULT_STAFF_EMAIL = "sergiojcsilva@hotmail.com";

function mailFrom() {
  return (
    process.env["MAIL_FROM"] ||
    process.env["RESEND_FROM"] ||
    "Sérgio Silva Imobiliária <onboarding@resend.dev>"
  );
}

function staffInbox(toEmail?: string | null) {
  return (
    toEmail ||
    process.env["STAFF_NOTIFY_EMAIL"] ||
    process.env["NOTIFY_EMAIL"] ||
    DEFAULT_STAFF_EMAIL
  );
}

async function sendResendEmail(input: {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}): Promise<{ emailed: boolean }> {
  const resendKey = process.env["RESEND_API_KEY"];
  if (!resendKey) {
    console.info(`[mail] sem RESEND_API_KEY: ${input.subject} → ${input.to}`);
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
        from: mailFrom(),
        to: [input.to],
        subject: input.subject,
        html: input.html,
        text: input.text,
        ...(input.replyTo ? { reply_to: input.replyTo } : {}),
      }),
    });
    return { emailed: res.ok };
  } catch {
    return { emailed: false };
  }
}

export async function notifyStaff(alert: StaffAlert, toEmail?: string | null): Promise<{ emailed: boolean }> {
  const to = staffInbox(toEmail);
  if (!to) return { emailed: false };
  const template = staffAlertEmail({
    kind: alert.kind,
    subject: alert.subject,
    body: alert.body,
    ...(alert.leadName !== undefined ? { leadName: alert.leadName } : {}),
  });
  return sendResendEmail({
    to,
    subject: template.subject,
    html: template.html,
    text: template.text,
  });
}

export async function notifyClientConfirmation(input: {
  kind: "avaliacao" | "visita" | "alerta_comprador";
  toEmail: string;
  name: string;
  summaryLines: string[];
  preferredAtLabel?: string;
  propertyLabel?: string;
  replyTo?: string | null;
}): Promise<{ emailed: boolean }> {
  const to = input.toEmail.trim();
  if (!to || !to.includes("@")) return { emailed: false };
  const template = clientConfirmationEmail({
    kind: input.kind,
    name: input.name,
    summaryLines: input.summaryLines,
    ...(input.preferredAtLabel !== undefined ? { preferredAtLabel: input.preferredAtLabel } : {}),
    ...(input.propertyLabel !== undefined ? { propertyLabel: input.propertyLabel } : {}),
  });
  return sendResendEmail({
    to,
    subject: template.subject,
    html: template.html,
    text: template.text,
    replyTo: input.replyTo || staffInbox(),
  });
}
