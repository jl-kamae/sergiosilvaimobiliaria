/** Templates Auth Lovable/Supabase — os 6 emails de conta com a marca. */

import { readFileSync } from "node:fs";
import { join } from "node:path";

export type AuthEmailId =
  | "confirmation"
  | "invite"
  | "magic_link"
  | "email_change"
  | "recovery"
  | "reauthentication";

export type AuthEmailDef = {
  id: AuthEmailId;
  file: string;
  subject: string;
  eyebrow: string;
  title: string;
  intro: string;
  ctaLabel: string;
  note: string;
  /** Se true, mostra o código {{ .Token }} em vez do botão de link. */
  otp?: boolean;
  previewLabel: string;
};

const BRAND = {
  name: "Sérgio Silva Imobiliária",
  gold: "#C4A35A",
  goldSoft: "#E8D9B0",
  ink: "#2C2418",
  muted: "#6B6258",
  paper: "#F7F3EA",
  line: "#E5DFD4",
  phone: "927 996 520",
  email: "sergiojcsilva@hotmail.com",
  address: "Av. Cidade de Safed, 6300-537 Guarda",
};

export const authEmailDefs: AuthEmailDef[] = [
  {
    id: "confirmation",
    file: "confirmation.html",
    subject: "Confirme o seu email — Sérgio Silva Imobiliária",
    eyebrow: "Confirmação de conta",
    title: "Confirme o seu email",
    intro:
      "Bem-vindo à área da equipa da Sérgio Silva Imobiliária. Para activar a conta, confirme o endereço de email com o botão abaixo.",
    ctaLabel: "Confirmar email",
    note: "Se não criou esta conta, pode ignorar este email com segurança.",
    previewLabel: "Auth · Confirmação de conta",
  },
  {
    id: "invite",
    file: "invite.html",
    subject: "Convite para a equipa — Sérgio Silva Imobiliária",
    eyebrow: "Convite",
    title: "Foi convidado para a equipa",
    intro:
      "Recebeu um convite para aceder à área da equipa da Sérgio Silva Imobiliária. Aceite o convite para definir o acesso e começar.",
    ctaLabel: "Aceitar convite",
    note: "Se não esperava este convite, ignore este email ou contacte a imobiliária.",
    previewLabel: "Auth · Convite",
  },
  {
    id: "magic_link",
    file: "magic_link.html",
    subject: "Ligação de acesso — Sérgio Silva Imobiliária",
    eyebrow: "Acesso sem palavra-passe",
    title: "Entre na área da equipa",
    intro:
      "Utilize a ligação segura abaixo para entrar na área da equipa. O link é temporário e de uso único.",
    ctaLabel: "Entrar agora",
    note: "Se não pediu este acesso, ignore este email. Ninguém consegue entrar sem o link.",
    previewLabel: "Auth · Magic link",
  },
  {
    id: "email_change",
    file: "email_change.html",
    subject: "Confirme o novo email — Sérgio Silva Imobiliária",
    eyebrow: "Alteração de email",
    title: "Confirme o novo email",
    intro:
      "Pediu para alterar o email da conta da equipa. Confirme o novo endereço para concluir a mudança.",
    ctaLabel: "Confirmar novo email",
    note: "Se não pediu esta alteração, ignore este email e contacte um administrador.",
    previewLabel: "Auth · Alteração de email",
  },
  {
    id: "recovery",
    file: "recovery.html",
    subject: "Recuperar palavra-passe — Sérgio Silva Imobiliária",
    eyebrow: "Segurança da conta",
    title: "Redefinir a palavra-passe",
    intro:
      "Recebemos um pedido para redefinir a palavra-passe da área da equipa. Utilize o botão abaixo para escolher uma nova. O link é temporário e de uso único.",
    ctaLabel: "Escolher nova palavra-passe",
    note: "Se não pediu esta recuperação, ignore este email. A palavra-passe actual mantém-se.",
    previewLabel: "Auth · Recuperação de palavra-passe",
  },
  {
    id: "reauthentication",
    file: "reauthentication.html",
    subject: "Código de verificação — Sérgio Silva Imobiliária",
    eyebrow: "Verificação de segurança",
    title: "Confirme que é você",
    intro:
      "Para concluir uma acção sensível na área da equipa, introduza o código de verificação abaixo. O código expira em breve.",
    ctaLabel: "",
    note: "Se não iniciou esta acção, ignore este email e altere a palavra-passe se necessário.",
    otp: true,
    previewLabel: "Auth · Reautenticação",
  },
];

/** Gera o HTML Auth (variáveis Go template do Supabase/Lovable). */
export function renderAuthEmailHtml(def: AuthEmailDef) {
  const action = def.otp
    ? `<tr><td style="padding:28px 0 8px;">
        <div style="display:inline-block;border:1px solid ${BRAND.line};background:${BRAND.paper};border-radius:10px;padding:18px 28px;">
          <p style="margin:0;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:${BRAND.muted};">Código</p>
          <p style="margin:10px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:32px;letter-spacing:0.18em;color:${BRAND.ink};font-weight:500;">{{ .Token }}</p>
        </div>
      </td></tr>`
    : `<tr><td style="padding:28px 0 8px;">
        <a href="{{ .ConfirmationURL }}" style="display:inline-block;background:${BRAND.gold};color:#1f1a12;text-decoration:none;font-size:14px;font-weight:600;padding:14px 22px;border-radius:8px;">
          ${def.ctaLabel}
        </a>
      </td></tr>`;

  return `<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${def.title}</title>
</head>
<body style="margin:0;padding:0;background:#ffffff;color:${BRAND.ink};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${def.intro}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#ffffff;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#FFFFFF;border:1px solid ${BRAND.line};border-radius:14px;overflow:hidden;">
          <tr>
            <td style="height:6px;background:linear-gradient(90deg,${BRAND.gold}, ${BRAND.goldSoft});"></td>
          </tr>
          <tr>
            <td style="padding:28px 28px 8px;background:${BRAND.paper};">
              <p style="margin:0;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:${BRAND.gold};font-weight:600;">${BRAND.name}</p>
              <p style="margin:14px 0 0;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:${BRAND.muted};">${def.eyebrow}</p>
              <h1 style="margin:10px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:28px;line-height:1.25;font-weight:500;color:${BRAND.ink};">${def.title}</h1>
              <p style="margin:14px 0 0;font-size:15px;line-height:1.65;color:${BRAND.muted};">${def.intro}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:8px 28px 28px;background:#ffffff;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                ${action}
                <tr><td style="padding-top:18px;font-size:13px;line-height:1.6;color:${BRAND.muted};">${def.note}</td></tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:22px 28px;background:${BRAND.paper};border-top:1px solid ${BRAND.line};">
              <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:16px;color:${BRAND.ink};">${BRAND.name}</p>
              <p style="margin:8px 0 0;font-size:12px;line-height:1.7;color:${BRAND.muted};">
                ${BRAND.address}<br />
                <a href="tel:+351927996520" style="color:${BRAND.ink};text-decoration:none;">${BRAND.phone}</a>
                ·
                <a href="mailto:${BRAND.email}" style="color:${BRAND.ink};text-decoration:none;">${BRAND.email}</a>
              </p>
            </td>
          </tr>
        </table>
        <p style="margin:18px 0 0;font-size:11px;color:${BRAND.muted};">Email automático · ${BRAND.name}</p>
      </td>
    </tr>
  </table>
</body>
</html>
`;
}

/** Pré-visualização no BO: substitui variáveis Auth por exemplos. */
export function previewAuthEmail(def: AuthEmailDef) {
  let html = renderAuthEmailHtml(def);
  html = html
    .replaceAll("{{ .ConfirmationURL }}", "https://exemplo.pt/auth/callback")
    .replaceAll("{{ .Token }}", "482913");
  return {
    id: `auth-${def.id}`,
    label: def.previewLabel,
    subject: def.subject,
    html,
    text: `${def.title}\n\n${def.intro}\n\n— ${BRAND.name}`,
  };
}

export function readAuthTemplateFromDisk(def: AuthEmailDef, root = process.cwd()) {
  return readFileSync(join(root, "supabase", "templates", def.file), "utf8");
}
