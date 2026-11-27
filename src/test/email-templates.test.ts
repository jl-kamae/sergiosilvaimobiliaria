import { describe, expect, it } from "vitest";
import { authEmailDefs, readAuthTemplateFromDisk, renderAuthEmailHtml } from "@/lib/auth-email-templates";
import { clientConfirmationEmail, passwordRecoveryEmail, staffAlertEmail } from "@/lib/email-templates";

describe("email templates", () => {
  it("builds branded staff alerts with structured details", () => {
    const mail = staffAlertEmail({
      kind: "avaliacao",
      subject: "Novo pedido de avaliação — Ana",
      body: "Nome: Ana\nEmail: ana@exemplo.pt\nConcelho: Guarda",
      leadName: "Ana",
    });
    expect(mail.subject.toLowerCase()).toContain("avalia");
    expect(mail.html).toContain("Sérgio Silva Imobiliária");
    expect(mail.html).toContain("Ana");
    expect(mail.html).toContain("Guarda");
    expect(mail.html).toContain("linear-gradient");
    expect(mail.text).toContain("Ana");
  });

  it("builds client confirmations for valuation and visit", () => {
    const valuation = clientConfirmationEmail({
      kind: "avaliacao",
      name: "João Lima",
      summaryLines: ["Concelho: Guarda", "Tipologia: T3"],
    });
    expect(valuation.subject.toLowerCase()).toContain("avalia");
    expect(valuation.html).toContain("João");
    expect(valuation.html.toLowerCase()).toContain("recebemos");

    const visit = clientConfirmationEmail({
      kind: "visita",
      name: "Maria",
      propertyLabel: "SSI-101 · Moradia",
      preferredAtLabel: "sexta-feira, 28 de novembro de 2026 às 15:00",
      summaryLines: [],
    });
    expect(visit.subject).toMatch(/visita/i);
    expect(visit.html).toContain("SSI-101");
    expect(visit.html).toContain("15:00");
  });

  it("covers all six auth email templates on disk", () => {
    expect(authEmailDefs.map((d) => d.id)).toEqual([
      "confirmation",
      "invite",
      "magic_link",
      "email_change",
      "recovery",
      "reauthentication",
    ]);
    for (const def of authEmailDefs) {
      const html = readAuthTemplateFromDisk(def);
      expect(html).toContain("Sérgio Silva Imobiliária");
      expect(html).toContain(def.title);
      if (def.otp) expect(html).toContain("{{ .Token }}");
      else expect(html).toContain("{{ .ConfirmationURL }}");
      expect(renderAuthEmailHtml(def)).toContain(def.ctaLabel || "{{ .Token }}");
    }
  });

  it("builds branded password recovery for app send", () => {
    const app = passwordRecoveryEmail({
      resetUrl: "https://exemplo.pt/reset-password",
      email: "joao@exemplo.pt",
    });
    expect(app.subject.toLowerCase()).toContain("palavra-passe");
    expect(app.html).toContain("Escolher nova palavra-passe");
    expect(app.html).toContain("https://exemplo.pt/reset-password");
  });
});
