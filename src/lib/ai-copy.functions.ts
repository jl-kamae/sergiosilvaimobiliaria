import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const propertyInput = z.object({
  title: z.string().min(1).max(250),
  property_type: z.string().max(80),
  operation: z.enum(["venda", "arrendamento"]),
  rooms: z.string().max(30),
  bathrooms: z.number().nullable().optional(),
  area_util: z.number().nullable().optional(),
  area_bruta: z.number().nullable().optional(),
  year: z.number().nullable().optional(),
  energy_certificate: z.string().nullable().optional(),
  zone: z.string().nullable().optional(),
  council: z.string().nullable().optional(),
  district: z.string().nullable().optional(),
  price: z.number().nonnegative(),
  features: z.array(z.string()).max(40).optional().default([]),
  notes: z.string().max(1000).optional().default(""),
});

function fallbackDescription(data: z.infer<typeof propertyInput>) {
  const where = [data.zone, data.council, data.district].filter(Boolean).join(", ") || "Portugal";
  const area = data.area_util ? `${data.area_util} m² úteis` : data.area_bruta ? `${data.area_bruta} m² brutos` : null;
  const bits = [
    data.rooms,
    data.bathrooms ? `${data.bathrooms} casas de banho` : null,
    area,
    data.year ? `ano ${data.year}` : null,
    data.energy_certificate ? `certificado energético ${data.energy_certificate}` : null,
  ].filter(Boolean);
  const op = data.operation === "venda" ? "à venda" : "para arrendamento";
  return `${data.title} ${op} em ${where}. ${bits.length ? `Imóvel ${data.property_type} com ${bits.join(", ")}.` : ""} Espaço pensado para viver com conforto, luminosidade e boa localização. A Sérgio Silva Imobiliária acompanha todo o processo com proximidade e rigor.${data.notes ? ` ${data.notes}` : ""}`.replace(/\s+/g, " ").trim();
}

async function callLovableGateway(system: string, user: string): Promise<string | null> {
  const key = process.env["LOVABLE_API_KEY"];
  if (!key) return null;
  try {
    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        temperature: 0.7,
      }),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const text = json.choices?.[0]?.message?.content?.trim();
    return text || null;
  } catch {
    return null;
  }
}

/** Gera descrição comercial em português a partir dos dados do imóvel. */
export const generatePropertyDescription = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(propertyInput)
  .handler(async ({ context, data }) => {
    const { data: staff } = await context.supabase.rpc("is_staff");
    if (!staff) throw new Error("Acesso reservado à equipa.");
    const system =
      "És copywriter imobiliário em Portugal. Escreve descrições elegantes, claras e profissionais em português europeu. Sem emojis. Sem inventar amenidades que não estejam nos dados. 2 a 3 parágrafos curtos.";
    const user = `Gera a descrição para este imóvel:\n${JSON.stringify(data, null, 2)}`;
    const ai = await callLovableGateway(system, user);
    return { text: ai ?? fallbackDescription(data), source: ai ? ("ia" as const) : ("modelo" as const) };
  });

const socialInput = propertyInput.extend({
  platform: z.enum(["facebook", "instagram", "linkedin", "tiktok", "youtube"]),
});

function socialFallback(data: z.infer<typeof socialInput>) {
  const where = [data.zone, data.council].filter(Boolean).join(", ") || "Portugal";
  const price = new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(
    data.price,
  );
  const base = `${data.title} · ${data.rooms} · ${where}\n${price}${data.operation === "arrendamento" ? "/mês" : ""}\nCom a Sérgio Silva Imobiliária. Peça visita.`;
  switch (data.platform) {
    case "instagram":
      return `${base}\n\n#imobiliaria #casas #${(data.council || "portugal").toLowerCase().replace(/\s+/g, "")} #sergiosilvaimobiliaria`;
    case "linkedin":
      return `Nova oportunidade ${data.operation === "venda" ? "de compra" : "de arrendamento"}: ${data.title} (${data.rooms}) em ${where}. Valor: ${price}. A equipa Sérgio Silva Imobiliária acompanha todo o processo.`;
    case "tiktok":
      return `Tour rápido: ${data.title} em ${where}. ${data.rooms}, ${price}. Quer visitar?`;
    case "youtube":
      return `Título: ${data.title} | ${where}\nDescrição: Conheça este ${data.property_type} ${data.rooms} com a Sérgio Silva Imobiliária. Valor ${price}. Contacte-nos para marcar visita.`;
    default:
      return `${base}\n\nFale connosco para mais informações ou para marcar uma visita.`;
  }
}

/** Textos prontos para publicar nas redes a partir dos dados do imóvel. */
export const generateSocialCopy = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(socialInput)
  .handler(async ({ context, data }) => {
    const { data: staff } = await context.supabase.rpc("is_staff");
    if (!staff) throw new Error("Acesso reservado à equipa.");
    const system = `Escreve um texto curto para ${data.platform} (português europeu) a divulgar um imóvel. Tom elegante da Sérgio Silva Imobiliária. Sem inventar factos. Inclui call-to-action suave.`;
    const user = JSON.stringify(data, null, 2);
    const ai = await callLovableGateway(system, user);
    return { text: ai ?? socialFallback(data), source: ai ? ("ia" as const) : ("modelo" as const) };
  });

const translateInput = z.object({
  title: z.string().min(1).max(250),
  description: z.string().max(8000).optional().default(""),
});

function fallbackEnglish(data: z.infer<typeof translateInput>) {
  const title = data.title.trim();
  const description = data.description.trim();
  return {
    title_en: title,
    description_en: description
      ? `${description}\n\n(English version pending professional review.)`
      : "",
  };
}

/** Traduz título e descrição PT → EN para o site bilingue. */
export const translatePropertyToEnglish = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(translateInput)
  .handler(async ({ context, data }) => {
    const { data: staff } = await context.supabase.rpc("is_staff");
    if (!staff) throw new Error("Acesso reservado à equipa.");
    const system =
      "You translate Portuguese (Portugal) real-estate listing copy into clear, elegant British English. Keep facts unchanged. Do not invent amenities. Return JSON only with keys title_en and description_en.";
    const user = JSON.stringify({ title: data.title, description: data.description });
    const ai = await callLovableGateway(system, user);
    if (ai) {
      try {
        const cleaned = ai.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
        const parsed = JSON.parse(cleaned) as { title_en?: unknown; description_en?: unknown };
        if (typeof parsed.title_en === "string") {
          return {
            title_en: parsed.title_en.trim() || data.title,
            description_en: typeof parsed.description_en === "string" ? parsed.description_en.trim() : "",
            source: "ia" as const,
          };
        }
      } catch {
        /* fall through */
      }
    }
    return { ...fallbackEnglish(data), source: "modelo" as const };
  });
