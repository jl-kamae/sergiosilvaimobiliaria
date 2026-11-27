/** Estimativa indicativa para o simulador «Avaliação gratuita» (Portugal). */

export const propertyTypes = [
  { id: "apartamento", label: "Apartamento" },
  { id: "moradia", label: "Moradia" },
  { id: "terreno", label: "Terreno" },
  { id: "loja", label: "Loja / comércio" },
  { id: "escritorio", label: "Escritório" },
] as const;

export const typologies = ["T0", "T1", "T2", "T3", "T4", "T5+", "N/A"] as const;

export const propertyConditions = [
  { id: "novo", label: "Novo / em construção", factor: 1.18 },
  { id: "renovado", label: "Recente ou renovado", factor: 1.08 },
  { id: "bom", label: "Bom estado", factor: 1 },
  { id: "a_renovar", label: "A necessitar de obras", factor: 0.82 },
] as const;

/** Distritos e opções de localização em todo o país. */
export const councils = [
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
] as const;

export type PropertyTypeId = (typeof propertyTypes)[number]["id"];
export type PropertyConditionId = (typeof propertyConditions)[number]["id"];
export type CouncilId = (typeof councils)[number];
export type TypologyId = (typeof typologies)[number];

/** Valores médios indicativos €/m² (referência nacional aproximada; ajustada por distrito). */
const baseEurPerSqm: Record<PropertyTypeId, number> = {
  apartamento: 1600,
  moradia: 1450,
  terreno: 80,
  loja: 1400,
  escritorio: 1500,
};

const typologyBoost: Partial<Record<TypologyId, number>> = {
  T0: 0.94,
  T1: 0.97,
  T2: 1,
  T3: 1.03,
  T4: 1.05,
  "T5+": 1.07,
  "N/A": 1,
};

const councilFactor: Partial<Record<CouncilId, number>> = {
  Lisboa: 2.35,
  Porto: 1.85,
  Setúbal: 1.55,
  Faro: 1.7,
  Aveiro: 1.2,
  Braga: 1.25,
  Coimbra: 1.15,
  Leiria: 1.15,
  Santarém: 1.05,
  Madeira: 1.45,
  Açores: 1.1,
  Viseu: 0.85,
  Guarda: 0.62,
  "Castelo Branco": 0.7,
  "Vila Real": 0.75,
  Bragança: 0.68,
  "Viana do Castelo": 1.05,
  Évora: 0.95,
  Beja: 0.72,
  Portalegre: 0.7,
  Outro: 1,
};

export type ValuationInput = {
  propertyType: PropertyTypeId;
  typology: TypologyId;
  areaUtil: number;
  council: CouncilId;
  condition: PropertyConditionId;
};

export type ValuationEstimate = {
  low: number;
  mid: number;
  high: number;
  eurPerSqm: number;
};

export function estimatePropertyValue(input: ValuationInput): ValuationEstimate {
  const area = Math.max(1, Math.min(input.areaUtil, 5000));
  const condition = propertyConditions.find((c) => c.id === input.condition)?.factor ?? 1;
  const typeBase = baseEurPerSqm[input.propertyType];
  const typo = typologyBoost[input.typology] ?? 1;
  const place = councilFactor[input.council] ?? 1;
  const eurPerSqm = Math.round(typeBase * condition * typo * place);
  const mid = Math.round((eurPerSqm * area) / 500) * 500;
  const low = Math.round((mid * 0.9) / 500) * 500;
  const high = Math.round((mid * 1.12) / 500) * 500;
  return { low, mid, high, eurPerSqm };
}

export function formatEuro(value: number) {
  return new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatValuationSummary(input: ValuationInput, estimate: ValuationEstimate) {
  const typeLabel = propertyTypes.find((t) => t.id === input.propertyType)?.label ?? input.propertyType;
  const conditionLabel =
    propertyConditions.find((c) => c.id === input.condition)?.label ?? input.condition;
  return [
    "Pedido de avaliação gratuita (simulador do site)",
    `Tipo: ${typeLabel}`,
    `Tipologia: ${input.typology}`,
    `Área útil: ${input.areaUtil} m²`,
    `Localização: ${input.council}`,
    `Estado: ${conditionLabel}`,
    `Estimativa indicativa: ${formatEuro(estimate.low)} – ${formatEuro(estimate.high)} (ref. ${formatEuro(estimate.mid)})`,
  ].join("\n");
}
