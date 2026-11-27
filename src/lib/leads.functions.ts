import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import {
  estimatePropertyValue,
  formatValuationSummary,
  type ValuationInput,
} from "@/lib/valuation";
import { honeypotSchema, isHoneypotTriggered } from "@/lib/form-security";

const valuationLeadSchema = z.object({
  name: z.string().trim().min(2).max(200),
  email: z.union([z.string().trim().email().max(200), z.literal("")]).default(""),
  phone: z.string().trim().max(40).default(""),
  consent: z.literal(true),
  company_website: honeypotSchema,
  notes: z.string().trim().max(2000).optional().default(""),
  propertyType: z.enum(["apartamento", "moradia", "terreno", "loja", "escritorio"]),
  typology: z.enum(["T0", "T1", "T2", "T3", "T4", "T5+", "N/A"]),
  areaUtil: z.number().positive().max(5000),
  council: z.enum([
    "Aveiro",
    "Beja",
    "Braga",
    "Bragança",
    "Castelo Branco",
    "Coimbra",
    "Évora",
    "Faro",
    "Guarda",
    "Leiria",
    "Lisboa",
    "Portalegre",
    "Porto",
    "Santarém",
    "Setúbal",
    "Viana do Castelo",
    "Vila Real",
    "Viseu",
    "Açores",
    "Madeira",
    "Outro",
  ]),
  condition: z.enum(["novo", "renovado", "bom", "a_renovar"]),
});

function anonClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"] ?? process.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"] ?? process.env["VITE_SUPABASE_URL"];
  if (!key || !url) throw new Error("Serviço indisponível");
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

/** Recebe o pedido de avaliação do site público e cria um contacto na área da equipa. */
export const submitValuationLead = createServerFn({ method: "POST" })
  .inputValidator(valuationLeadSchema)
  .handler(async ({ data }) => {
    const input: ValuationInput = {
      propertyType: data.propertyType,
      typology: data.typology,
      areaUtil: data.areaUtil,
      council: data.council,
      condition: data.condition,
    };
    const estimate = estimatePropertyValue(input);
    if (isHoneypotTriggered(data.company_website)) {
      return { ok: true as const, estimate };
    }
    if (!data.email && !data.phone) {
      throw new Error("Indique um email ou telefone para podermos contactá-lo.");
    }
    const summary = formatValuationSummary(input, estimate);
    const message = data.notes ? `${summary}\n\nNotas do proprietário:\n${data.notes}` : summary;
    const client = anonClient();
    const result = await client.from("leads").insert({
      name: data.name,
      email: data.email || null,
      phone: data.phone || null,
      consent: true,
      source: "formulario",
      status: "novo",
      message,
      utm: {
        form: "avaliacao_gratuita",
        property_type: data.propertyType,
        typology: data.typology,
        area_util: data.areaUtil,
        council: data.council,
        condition: data.condition,
        estimate_low: estimate.low,
        estimate_mid: estimate.mid,
        estimate_high: estimate.high,
      },
    });
    if (result.error) throw new Error("Não foi possível enviar o pedido. Tente novamente.");
    try {
      const { notifyStaff, notifyClientConfirmation } = await import("@/lib/staff-notify");
      const settings = await client.from("site_settings").select("email,phone").eq("id", 1).maybeSingle();
      await notifyStaff(
        {
          kind: "avaliacao",
          subject: `Novo pedido de avaliação — ${data.name}`,
          body: [
            `Nome: ${data.name}`,
            data.email ? `Email: ${data.email}` : null,
            data.phone ? `Telefone: ${data.phone}` : null,
            "",
            message,
          ]
            .filter((line) => line !== null)
            .join("\n"),
          leadName: data.name,
        },
        settings.data?.email,
      );
      if (data.email) {
        await notifyClientConfirmation({
          kind: "avaliacao",
          toEmail: data.email,
          name: data.name,
          summaryLines: [
            `Concelho: ${data.council}`,
            `Tipo: ${data.propertyType}`,
            `Tipologia: ${data.typology}`,
            `Área útil: ${data.areaUtil} m²`,
            `Estimativa indicativa: ${estimate.low.toLocaleString("pt-PT")} € – ${estimate.high.toLocaleString("pt-PT")} €`,
          ],
          replyTo: settings.data?.email ?? null,
        });
      }
    } catch {
      /* alerta opcional */
    }
    return { ok: true as const, estimate };
  });

const buyerAlertSchema = z.object({
  name: z.string().trim().min(2).max(200),
  email: z.union([z.string().trim().email().max(200), z.literal("")]).default(""),
  phone: z.string().trim().max(40).default(""),
  consent: z.literal(true),
  company_website: honeypotSchema,
  council: z.string().trim().min(1).max(80),
  typology: z.string().trim().min(1).max(40),
  budgetMax: z.number().positive().max(50_000_000).optional(),
  details: z.string().trim().max(2000).optional().default(""),
});

/** Alerta de comprador: guarda o perfil de procura para a equipa contactar quando houver match. */
export const submitBuyerAlert = createServerFn({ method: "POST" })
  .inputValidator(buyerAlertSchema)
  .handler(async ({ data }) => {
    if (isHoneypotTriggered(data.company_website)) return { ok: true as const };
    if (!data.email && !data.phone) {
      throw new Error("Indique um email ou telefone para podermos contactá-lo.");
    }
    const budget =
      typeof data.budgetMax === "number"
        ? new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(
            data.budgetMax,
          )
        : "Não indicado";
    const message = [
      "Alerta «Não encontrou o que procura?»",
      `Zona: ${data.council}`,
      `Tipologia: ${data.typology}`,
      `Orçamento máximo: ${budget}`,
      data.details ? `Detalhes: ${data.details}` : null,
    ]
      .filter(Boolean)
      .join("\n");
    const client = anonClient();
    const result = await client.from("leads").insert({
      name: data.name,
      email: data.email || null,
      phone: data.phone || null,
      consent: true,
      source: "formulario",
      status: "novo",
      message,
      utm: {
        form: "alerta_comprador",
        council: data.council,
        typology: data.typology,
        budget_max: data.budgetMax ?? null,
      },
    });
    if (result.error) throw new Error("Não foi possível criar o alerta. Tente novamente.");
    try {
      const { notifyStaff, notifyClientConfirmation } = await import("@/lib/staff-notify");
      const settings = await client.from("site_settings").select("email").eq("id", 1).maybeSingle();
      await notifyStaff(
        {
          kind: "alerta_comprador",
          subject: `Novo alerta de procura — ${data.name}`,
          body: [
            `Nome: ${data.name}`,
            data.email ? `Email: ${data.email}` : null,
            data.phone ? `Telefone: ${data.phone}` : null,
            "",
            message,
          ]
            .filter((line) => line !== null)
            .join("\n"),
          leadName: data.name,
        },
        settings.data?.email,
      );
      if (data.email) {
        await notifyClientConfirmation({
          kind: "alerta_comprador",
          toEmail: data.email,
          name: data.name,
          summaryLines: [
            `Zona: ${data.council}`,
            `Tipologia: ${data.typology}`,
            `Orçamento máximo: ${budget}`,
          ],
          replyTo: settings.data?.email ?? null,
        });
      }
    } catch {
      /* alerta opcional */
    }
    return { ok: true as const };
  });

const visitRequestSchema = z.object({
  propertyId: z.string().uuid(),
  propertyTitle: z.string().trim().min(1).max(250),
  propertyReference: z.string().trim().min(1).max(40),
  name: z.string().trim().min(2).max(200),
  email: z.union([z.string().trim().email().max(200), z.literal("")]).default(""),
  phone: z.string().trim().max(40).default(""),
  consent: z.literal(true),
  company_website: honeypotSchema,
  preferredAt: z.string().datetime(),
  notes: z.string().trim().max(2000).optional().default(""),
});

/** Pedido de visita a partir da ficha pública do imóvel. */
export const submitVisitRequest = createServerFn({ method: "POST" })
  .inputValidator(visitRequestSchema)
  .handler(async ({ data }) => {
    if (isHoneypotTriggered(data.company_website)) return { ok: true as const };
    if (!data.email && !data.phone) {
      throw new Error("Indique um email ou telefone para confirmarmos a visita.");
    }
    const preferred = new Date(data.preferredAt);
    if (Number.isNaN(preferred.getTime()) || preferred.getTime() < Date.now() - 60_000) {
      throw new Error("Escolha uma data e hora futuras para a visita.");
    }
    const client = anonClient();
    const message = [
      `Pedido de visita · ${data.propertyReference} · ${data.propertyTitle}`,
      `Data/hora pretendida: ${preferred.toLocaleString("pt-PT")}`,
      data.notes ? `Notas: ${data.notes}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    const lead = await client.from("leads").insert({
      name: data.name,
      email: data.email || null,
      phone: data.phone || null,
      consent: true,
      source: "formulario",
      status: "visita_agendada",
      message,
      utm: {
        form: "pedido_visita",
        property_id: data.propertyId,
        property_reference: data.propertyReference,
        preferred_at: data.preferredAt,
      },
    });
    const visit = await client.from("visits").insert({
      property_id: data.propertyId,
      scheduled_at: data.preferredAt,
      status: "pendente",
      notes: `${message}\nContacto: ${data.name} · ${data.email || "—"} · ${data.phone || "—"}`,
    });
    if (lead.error && visit.error) throw new Error("Não foi possível enviar o pedido de visita.");

    try {
      const { notifyStaff, notifyClientConfirmation } = await import("@/lib/staff-notify");
      const settings = await client.from("site_settings").select("email").eq("id", 1).maybeSingle();
      const preferredLabel = preferred.toLocaleString("pt-PT", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
      await notifyStaff(
        {
          kind: "visita",
          subject: `Pedido de visita — ${data.propertyReference}`,
          body: [
            `Nome: ${data.name}`,
            data.email ? `Email: ${data.email}` : null,
            data.phone ? `Telefone: ${data.phone}` : null,
            `Imóvel: ${data.propertyReference} · ${data.propertyTitle}`,
            `Data/hora pretendida: ${preferredLabel}`,
            data.notes ? `Notas: ${data.notes}` : null,
          ]
            .filter(Boolean)
            .join("\n"),
          leadName: data.name,
        },
        settings.data?.email,
      );
      if (data.email) {
        await notifyClientConfirmation({
          kind: "visita",
          toEmail: data.email,
          name: data.name,
          propertyLabel: `${data.propertyReference} · ${data.propertyTitle}`,
          preferredAtLabel: preferredLabel,
          summaryLines: data.notes ? [`Notas: ${data.notes}`] : [],
          replyTo: settings.data?.email ?? null,
        });
      }
    } catch {
      /* alerta opcional */
    }
    return { ok: true as const };
  });
