export type AppRole = "admin" | "gestor" | "agente" | "marketing";

export const APP_ROLES: AppRole[] = ["admin", "gestor", "agente", "marketing"];

export const ROLE_LABELS: Record<AppRole, string> = {
  admin: "Administrador",
  gestor: "Gestor",
  agente: "Agente",
  marketing: "Marketing",
};

export const ROLE_DESCRIPTIONS: Record<AppRole, string> = {
  admin: "Acede a tudo, incluindo utilizadores, funções e auditoria.",
  gestor: "Imóveis, leads, conteúdos e relatórios.",
  agente: "Apenas os imóveis e leads que lhe estão atribuídos.",
  marketing: "Conteúdos, redes sociais e estatísticas.",
};

export function hasRole(roles: readonly AppRole[] | undefined, role: AppRole): boolean {
  return Array.isArray(roles) && roles.includes(role);
}

export function isPropertyManager(roles: readonly AppRole[] | undefined): boolean {
  return hasRole(roles, "admin") || hasRole(roles, "gestor");
}

export function canAddTeamMember(memberIds: readonly string[], targetId: string): boolean {
  const existing = new Set(memberIds);
  return existing.has(targetId) || existing.size < 3;
}
