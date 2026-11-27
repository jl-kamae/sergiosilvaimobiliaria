import { z } from "zod";

/** Campo honeypot: humanos deixam vazio; robôs costumam preenchê-lo. */
export const HONEYPOT_NAME = "company_website";

export const honeypotSchema = z.string().max(200).optional().default("");

/** True quando o envio parece automatizado. */
export function isHoneypotTriggered(value: string | null | undefined) {
  return typeof value === "string" && value.trim().length > 0;
}

export type GdprPurpose = "avaliacao" | "alerta_comprador" | "visita";

export const gdprPurposeCopy: Record<
  GdprPurpose,
  { purpose: string; consent: string }
> = {
  avaliacao: {
    purpose:
      "Finalidade: contactá-lo sobre a avaliação gratuita do seu imóvel e, se fizer sentido, sobre serviços de mediação da Sérgio Silva Imobiliária.",
    consent:
      "Autorizo a Sérgio Silva Imobiliária a tratar os meus dados de contacto para me responder sobre este pedido de avaliação gratuita e eventual acompanhamento comercial.",
  },
  alerta_comprador: {
    purpose:
      "Finalidade: guardar o seu perfil de procura e contactá-lo quando entrarem imóveis alinhados com os critérios indicados.",
    consent:
      "Autorizo a Sérgio Silva Imobiliária a tratar os meus dados de contacto para me alertar sobre imóveis correspondentes a este pedido.",
  },
  visita: {
    purpose:
      "Finalidade: marcar, confirmar e acompanhar o pedido de visita ao imóvel seleccionado.",
    consent:
      "Autorizo a Sérgio Silva Imobiliária a tratar os meus dados de contacto para marcar e confirmar esta visita.",
  },
};
