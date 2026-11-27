/** Preferências pessoais da área da equipa (guardadas em user_metadata). */

export type StaffPreferences = {
  email_leads: boolean;
  email_visits: boolean;
  email_digest: boolean;
  compact_lists: boolean;
  sound_alerts: boolean;
};

export const defaultStaffPreferences: StaffPreferences = {
  email_leads: true,
  email_visits: true,
  email_digest: false,
  compact_lists: false,
  sound_alerts: false,
};

export const preferenceCopy: {
  key: keyof StaffPreferences;
  title: string;
  description: string;
}[] = [
  {
    key: "email_leads",
    title: "Alertas de novos contactos",
    description: "Receber email quando entra um pedido de avaliação, alerta ou contacto.",
  },
  {
    key: "email_visits",
    title: "Alertas de pedidos de visita",
    description: "Ser avisado quando alguém pede visita a um imóvel no site.",
  },
  {
    key: "email_digest",
    title: "Resumo semanal",
    description: "Um email ao domingo com contactos novos, visitas e imóveis em destaque.",
  },
  {
    key: "compact_lists",
    title: "Listas mais compactas",
    description: "Reduzir o espaçamento nas listagens do backoffice para ver mais de uma vez.",
  },
  {
    key: "sound_alerts",
    title: "Som em notificações",
    description: "Toque discreto quando houver atualizações importantes nesta sessão.",
  },
];

export function parseStaffPreferences(raw: unknown): StaffPreferences {
  const source =
    raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  return {
    email_leads: source["email_leads"] !== false,
    email_visits: source["email_visits"] !== false,
    email_digest: source["email_digest"] === true,
    compact_lists: source["compact_lists"] === true,
    sound_alerts: source["sound_alerts"] === true,
  };
}
