/** Templates HTML de email — marca Sérgio Silva Imobiliária (clientes de email seguros). */

export type EmailKind = "avaliacao" | "alerta_comprador" | "visita" | "contacto";

const BRAND = {
  name: "Sérgio Silva Imobiliária",
  gold: "#C4A35A",
  goldSoft: "#E8D9B0",
  ink: "#2C2418",
  muted: "#6B6258",
  paper: "#F7F3EA",
  card: "#FFFFFF",
  line: "#E5DFD4",
  phone: "927 996 520",
  email: "sergiojcsilva@hotmail.com",
  address: "Av. Cidade de Safed, 6300-537 Guarda",
};

function siteUrl() {
  return (
    process.env["PUBLIC_SITE_URL"] ||
    process.env["VITE_SITE_URL"] ||
    "https://sergiosilvaimobiliaria.pt"
  ).replace(/\/$/, "");
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function rowsFromLines(body: string) {
  return body
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const split = line.indexOf(":");
      if (split > 0 && split < 40) {
        return {
          label: line.slice(0, split).trim(),
          value: line.slice(split + 1).trim(),
        };
      }
      return { label: "", value: line };
    });
}

function detailRows(body: string) {
  return rowsFromLines(body)
    .map((row) => {
      if (!row.label) {
        return `<tr><td colspan="2" style="padding:10px 0;border-bottom:1px solid ${BRAND.line};font-size:14px;line-height:1.6;color:${BRAND.ink};">${escapeHtml(row.value)}</td></tr>`;
      }
      return `<tr>
        <td style="padding:10px 12px 10px 0;border-bottom:1px solid ${BRAND.line};width:38%;vertical-align:top;font-size:12px;letter-spacing:0.04em;text-transform:uppercase;color:${BRAND.muted};">${escapeHtml(row.label)}</td>
        <td style="padding:10px 0;border-bottom:1px solid ${BRAND.line};font-size:14px;line-height:1.55;color:${BRAND.ink};font-weight:500;">${escapeHtml(row.value)}</td>
      </tr>`;
    })
    .join("");
}

function shell(opts: {
  preheader: string;
  eyebrow: string;
  title: string;
  intro: string;
  bodyHtml: string;
  cta?: { label: string; href: string; rawHref?: boolean };
  note?: string;
}) {
  const href = opts.cta?.rawHref ? opts.cta.href : escapeHtml(opts.cta?.href ?? "");
  const cta = opts.cta
    ? `<tr><td style="padding:28px 0 8px;">
        <a href="${href}" style="display:inline-block;background:${BRAND.gold};color:#1f1a12;text-decoration:none;font-size:14px;font-weight:600;padding:14px 22px;border-radius:8px;">
          ${escapeHtml(opts.cta.label)}
        </a>
      </td></tr>`
    : "";
  const note = opts.note
    ? `<tr><td style="padding-top:18px;font-size:13px;line-height:1.6;color:${BRAND.muted};">${escapeHtml(opts.note)}</td></tr>`
    : "";

  // Fundo exterior branco: requisito dos clientes de email / Lovable Auth.
  return `<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(opts.title)}</title>
</head>
<body style="margin:0;padding:0;background:#ffffff;color:${BRAND.ink};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(opts.preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#ffffff;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:${BRAND.card};border:1px solid ${BRAND.line};border-radius:14px;overflow:hidden;">
          <tr>
            <td style="height:6px;background:linear-gradient(90deg,${BRAND.gold}, ${BRAND.goldSoft});"></td>
          </tr>
          <tr>
            <td style="padding:28px 28px 8px;background:${BRAND.paper};">
              <p style="margin:0;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:${BRAND.gold};font-weight:600;">${escapeHtml(BRAND.name)}</p>
              <p style="margin:14px 0 0;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:${BRAND.muted};">${escapeHtml(opts.eyebrow)}</p>
              <h1 style="margin:10px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:28px;line-height:1.25;font-weight:500;color:${BRAND.ink};">${escapeHtml(opts.title)}</h1>
              <p style="margin:14px 0 0;font-size:15px;line-height:1.65;color:${BRAND.muted};">${escapeHtml(opts.intro)}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:8px 28px 28px;background:#ffffff;">
              ${opts.bodyHtml}
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                ${cta}
                ${note}
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:22px 28px;background:${BRAND.paper};border-top:1px solid ${BRAND.line};">
              <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:16px;color:${BRAND.ink};">${escapeHtml(BRAND.name)}</p>
              <p style="margin:8px 0 0;font-size:12px;line-height:1.7;color:${BRAND.muted};">
                ${escapeHtml(BRAND.address)}<br />
                <a href="tel:+351927996520" style="color:${BRAND.ink};text-decoration:none;">${escapeHtml(BRAND.phone)}</a>
                ·
                <a href="mailto:${BRAND.email}" style="color:${BRAND.ink};text-decoration:none;">${escapeHtml(BRAND.email)}</a>
              </p>
            </td>
          </tr>
        </table>
        <p style="margin:18px 0 0;font-size:11px;color:${BRAND.muted};">Email automático · ${escapeHtml(BRAND.name)}</p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

const kindEyebrow: Record<EmailKind, string> = {
  avaliacao: "Pedido de avaliação",
  alerta_comprador: "Alerta de procura",
  visita: "Pedido de visita",
  contacto: "Novo contacto",
};

export function staffAlertEmail(input: {
  kind: EmailKind;
  subject: string;
  body: string;
  leadName?: string;
}) {
  const title =
    input.kind === "avaliacao"
      ? "Nova avaliação no site"
      : input.kind === "visita"
        ? "Nova visita pedida"
        : input.kind === "alerta_comprador"
          ? "Novo alerta de procura"
          : "Novo contacto";

  const html = shell({
    preheader: input.subject,
    eyebrow: kindEyebrow[input.kind],
    title,
    intro: input.leadName
      ? `${input.leadName} deixou um pedido no site. Os detalhes estão abaixo para a equipa responder com rapidez.`
      : "Chegou um novo pedido no site. Os detalhes estão abaixo para a equipa responder com rapidez.",
    bodyHtml: `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:18px;">${detailRows(input.body)}</table>`,
    cta: { label: "Abrir área da equipa", href: `${siteUrl()}/backoffice/contactos` },
    note: "Este alerta foi gerado automaticamente a partir do formulário público.",
  });

  return {
    subject: input.subject,
    html,
    text: `${title}\n\n${input.body}\n\n— ${BRAND.name}`,
  };
}

export function clientConfirmationEmail(input: {
  kind: "avaliacao" | "visita" | "alerta_comprador";
  name: string;
  summaryLines: string[];
  preferredAtLabel?: string;
  propertyLabel?: string;
}) {
  const first = input.name.trim().split(/\s+/)[0] || "olá";
  if (input.kind === "avaliacao") {
    const body = ["Tipo de pedido: Avaliação gratuita", ...input.summaryLines].join("\n");
    return {
      subject: "Recebemos o seu pedido de avaliação — Sérgio Silva Imobiliária",
      html: shell({
        preheader: "Obrigado. A equipa vai analisar o seu pedido de avaliação.",
        eyebrow: "Confirmação",
        title: `${first}, recebemos o seu pedido.`,
        intro:
          "Obrigado por confiar na Sérgio Silva Imobiliária. A equipa já recebeu o pedido de avaliação gratuita e vai entrar em contacto consigo em breve.",
        bodyHtml: `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:18px;">${detailRows(body)}</table>`,
        cta: { label: "Visitar o site", href: siteUrl() },
        note: "Se não fez este pedido, pode ignorar este email ou contactar-nos.",
      }),
      text: `${first}, recebemos o seu pedido de avaliação.\n\n${body}\n\nA equipa entrará em contacto em breve.\n— ${BRAND.name}`,
    };
  }

  if (input.kind === "visita") {
    const body = [
      input.propertyLabel ? `Imóvel: ${input.propertyLabel}` : null,
      input.preferredAtLabel ? `Data/hora pretendida: ${input.preferredAtLabel}` : null,
      ...input.summaryLines,
    ]
      .filter(Boolean)
      .join("\n");
    return {
      subject: "Recebemos o seu pedido de visita — Sérgio Silva Imobiliária",
      html: shell({
        preheader: "O seu pedido de visita foi registado com sucesso.",
        eyebrow: "Confirmação de visita",
        title: `${first}, o pedido de visita chegou-nos.`,
        intro:
          "Obrigado. Registámos o seu interesse em visitar o imóvel. Um consultor confirma consigo a disponibilidade e os próximos passos.",
        bodyHtml: `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:18px;">${detailRows(body)}</table>`,
        cta: { label: "Ver imóveis", href: `${siteUrl()}/#imoveis` },
        note: "A data indicada é uma preferência — a confirmação final é feita pela equipa.",
      }),
      text: `${first}, recebemos o seu pedido de visita.\n\n${body}\n\nUm consultor confirma consigo em breve.\n— ${BRAND.name}`,
    };
  }

  const body = ["Tipo de pedido: Alerta de procura", ...input.summaryLines].join("\n");
  return {
    subject: "Recebemos o seu alerta de procura — Sérgio Silva Imobiliária",
    html: shell({
      preheader: "Vamos avisá-lo quando houver imóveis alinhados consigo.",
      eyebrow: "Confirmação",
      title: `${first}, o alerta ficou activo.`,
      intro:
        "Obrigado. Guardámos o seu perfil de procura. Quando entrarem imóveis alinhados com o que procura, a equipa entra em contacto.",
      bodyHtml: `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:18px;">${detailRows(body)}</table>`,
      cta: { label: "Continuar a explorar", href: `${siteUrl()}/#imoveis` },
    }),
    text: `${first}, o seu alerta de procura foi registado.\n\n${body}\n\n— ${BRAND.name}`,
  };
}

/** Recuperação de palavra-passe com branding (link já gerado). */
export function passwordRecoveryEmail(input: { resetUrl: string; email?: string }) {
  return {
    subject: "Recuperar palavra-passe — Sérgio Silva Imobiliária",
    html: shell({
      preheader: "Escolha uma nova palavra-passe para a área da equipa.",
      eyebrow: "Segurança da conta",
      title: "Redefinir a palavra-passe",
      intro:
        "Recebemos um pedido para redefinir a palavra-passe da área da equipa. Utilize o botão abaixo para escolher uma nova. O link é temporário e de uso único.",
      bodyHtml: input.email
        ? `<p style="margin:18px 0 0;font-size:14px;color:${BRAND.muted};">Conta: <strong style="color:${BRAND.ink};">${escapeHtml(input.email)}</strong></p>`
        : "",
      cta: { label: "Escolher nova palavra-passe", href: input.resetUrl },
      note: "Se não pediu esta recuperação, ignore este email. A palavra-passe actual mantém-se.",
    }),
    text: `Redefinir a palavra-passe\n\nAbra este link para escolher uma nova palavra-passe:\n${input.resetUrl}\n\nSe não pediu esta recuperação, ignore este email.\n— ${BRAND.name}`,
  };
}

/**
 * Template Auth Lovable/Supabase (variável {{ .ConfirmationURL }}).
 * Usar em More → Emails → Password reset, ou em supabase/templates/recovery.html.
 */
export function lovablePasswordRecoveryTemplate() {
  return {
    subject: "Recuperar palavra-passe — Sérgio Silva Imobiliária",
    html: shell({
      preheader: "Escolha uma nova palavra-passe para a área da equipa.",
      eyebrow: "Segurança da conta",
      title: "Redefinir a palavra-passe",
      intro:
        "Recebemos um pedido para redefinir a palavra-passe da área da equipa. Utilize o botão abaixo para escolher uma nova. O link é temporário e de uso único.",
      bodyHtml: "",
      cta: {
        label: "Escolher nova palavra-passe",
        href: "{{ .ConfirmationURL }}",
        rawHref: true,
      },
      note: "Se não pediu esta recuperação, ignore este email. A palavra-passe actual mantém-se.",
    }),
  };
}

export function previewEmailCatalog() {
  return [
    {
      id: "staff-avaliacao",
      label: "Alerta equipa · Avaliação",
      ...staffAlertEmail({
        kind: "avaliacao",
        subject: "Novo pedido de avaliação — Ana Costa",
        leadName: "Ana Costa",
        body: "Nome: Ana Costa\nEmail: ana@exemplo.pt\nTelefone: 912 000 000\nConcelho: Guarda\nTipo: moradia\nTipologia: T3",
      }),
    },
    {
      id: "cliente-avaliacao",
      label: "Confirmação cliente · Avaliação",
      ...clientConfirmationEmail({
        kind: "avaliacao",
        name: "Ana Costa",
        summaryLines: ["Concelho: Guarda", "Tipologia: T3", "Área útil: 140 m²"],
      }),
    },
    {
      id: "cliente-visita",
      label: "Confirmação cliente · Visita",
      ...clientConfirmationEmail({
        kind: "visita",
        name: "João Lima",
        propertyLabel: "SSI-120 · Apartamento luminoso",
        preferredAtLabel: "sexta-feira, 28 de novembro de 2026 às 15:00",
        summaryLines: [],
      }),
    },
    {
      id: "password-recovery",
      label: "Recuperação de palavra-passe",
      ...passwordRecoveryEmail({
        resetUrl: `${siteUrl()}/reset-password`,
        email: "equipa@exemplo.pt",
      }),
    },
  ];
}
