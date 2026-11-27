/** Dados privados de angariação (proprietário, CMI, propostas) guardados em features com marcador interno. */

export const OPS_MARKER = "__ssi_ops";

export const documentKinds = [
  { id: "caderneta_predial", label: "Caderneta Predial" },
  { id: "certidao_registo", label: "Certidão do Registo Predial" },
  { id: "licenca_utilizacao", label: "Licença de Utilização" },
  { id: "certificado_energetico", label: "Certificado Energético" },
] as const;

export type DocumentKindId = (typeof documentKinds)[number]["id"];

export const proposalStatuses = ["recebida", "contraproposta", "aceite", "recusada", "retirada"] as const;
export type ProposalStatus = (typeof proposalStatuses)[number];

export type PropertyProposal = {
  id: string;
  amount: number;
  counter_amount: number | null;
  status: ProposalStatus;
  note: string;
  created_at: string;
};

export type PropertyOps = {
  owner_name: string;
  owner_email: string;
  owner_phone: string;
  owner_nif: string;
  contract_type: "exclusividade" | "sem_exclusividade" | "";
  commission_percent: number | null;
  contract_expires_at: string | null;
  proposals: PropertyProposal[];
};

export const emptyOps = (): PropertyOps => ({
  owner_name: "",
  owner_email: "",
  owner_phone: "",
  owner_nif: "",
  contract_type: "",
  commission_percent: null,
  contract_expires_at: null,
  proposals: [],
});

function isOpsBlob(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value) && (value as { [OPS_MARKER]?: unknown })[OPS_MARKER] === true;
}

export function extractOps(features: unknown): PropertyOps {
  const list = Array.isArray(features) ? features : [];
  const blob = list.find(isOpsBlob);
  if (!blob) return emptyOps();
  const proposals = Array.isArray(blob["proposals"])
    ? (blob["proposals"] as PropertyProposal[]).filter((p) => p && typeof p === "object" && typeof p.id === "string")
    : [];
  return {
    owner_name: typeof blob["owner_name"] === "string" ? blob["owner_name"] : "",
    owner_email: typeof blob["owner_email"] === "string" ? blob["owner_email"] : "",
    owner_phone: typeof blob["owner_phone"] === "string" ? blob["owner_phone"] : "",
    owner_nif: typeof blob["owner_nif"] === "string" ? blob["owner_nif"] : "",
    contract_type:
      blob["contract_type"] === "exclusividade" || blob["contract_type"] === "sem_exclusividade"
        ? blob["contract_type"]
        : "",
    commission_percent: typeof blob["commission_percent"] === "number" ? blob["commission_percent"] : null,
    contract_expires_at: typeof blob["contract_expires_at"] === "string" ? blob["contract_expires_at"] : null,
    proposals,
  };
}

/** Junta dados públicos de features com o blob privado de operações. */
export function mergeFeatures(publicFeatures: unknown, ops: PropertyOps): unknown[] {
  const publicList = (Array.isArray(publicFeatures) ? publicFeatures : []).filter((item) => !isOpsBlob(item));
  return [...publicList, { [OPS_MARKER]: true, ...ops }];
}

/** Remove dados privados antes de qualquer resposta pública. */
export function publicFeatures(features: unknown): string[] {
  return (Array.isArray(features) ? features : []).filter(
    (item): item is string => typeof item === "string" && !isOpsBlob(item),
  );
}

/** Fases do funil comercial mapeadas aos estados já existentes na base de dados. */
export const funnelStages = [
  { id: "novo", label: "Novo contacto", status: "novo" as const },
  { id: "visita_agendada", label: "Visita agendada", status: "visita_agendada" as const },
  { id: "contactado", label: "Visita realizada", status: "contactado" as const },
  { id: "proposta", label: "Proposta / CPCV", status: "proposta" as const },
  { id: "fechado", label: "Escriturado", status: "fechado" as const },
  { id: "perdido", label: "Perdido", status: "perdido" as const },
] as const;
