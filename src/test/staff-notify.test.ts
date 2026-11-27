import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { notifyClientConfirmation, notifyStaff } from "@/lib/staff-notify";

describe("notifyStaff", () => {
  const originalFetch = globalThis.fetch;
  const env = { ...process.env };

  beforeEach(() => {
    process.env = { ...env };
    delete process.env["RESEND_API_KEY"];
    delete process.env["STAFF_NOTIFY_EMAIL"];
    delete process.env["NOTIFY_EMAIL"];
    delete process.env["MAIL_FROM"];
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    process.env = env;
  });

  it("defaults to the agency email when no override is set", async () => {
    const result = await notifyStaff({
      kind: "visita",
      subject: "Teste",
      body: "Pedido",
    });
    expect(result.emailed).toBe(false);
  });

  it("sends branded HTML via Resend when configured", async () => {
    process.env["RESEND_API_KEY"] = "re_test";
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const result = await notifyStaff(
      { kind: "avaliacao", subject: "Avaliação", body: "Nome: Ana\nEmail: ana@x.pt", leadName: "Ana" },
      "sergiojcsilva@hotmail.com",
    );
    expect(result.emailed).toBe(true);
    expect(fetchMock).toHaveBeenCalledOnce();
    const body = JSON.parse(String(((fetchMock.mock.calls[0] as unknown[] | undefined)?.[1] as RequestInit).body));
    expect(body.to).toEqual(["sergiojcsilva@hotmail.com"]);
    expect(body.html).toContain("Sérgio Silva Imobiliária");
    expect(body.text).toContain("Ana");
  });

  it("sends client confirmation emails with reply-to", async () => {
    process.env["RESEND_API_KEY"] = "re_test";
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const result = await notifyClientConfirmation({
      kind: "visita",
      toEmail: "cliente@exemplo.pt",
      name: "Cliente",
      propertyLabel: "SSI-120 · Apartamento",
      preferredAtLabel: "amanhã às 10:00",
      summaryLines: [],
      replyTo: "sergiojcsilva@hotmail.com",
    });
    expect(result.emailed).toBe(true);
    const body = JSON.parse(String(((fetchMock.mock.calls[0] as unknown[] | undefined)?.[1] as RequestInit).body));
    expect(body.to).toEqual(["cliente@exemplo.pt"]);
    expect(body.reply_to).toBe("sergiojcsilva@hotmail.com");
    expect(body.html).toContain("pedido de visita");
  });
});
