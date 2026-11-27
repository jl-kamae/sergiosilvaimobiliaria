/** Textos legíveis para o histórico de auditoria do backoffice. */

const actionLabels: Record<string, string> = {
  "imoveis.criado": "Criou um imóvel",
  "imoveis.atualizado": "Actualizou um imóvel",
  "contactos.criado": "Registou um contacto",
  "contactos.atualizado": "Actualizou um contacto",
  "agenda.criado": "Marcou uma visita",
  "agenda.atualizado": "Actualizou uma visita",
  "conteudos.criado": "Criou um conteúdo",
  "conteudos.atualizado": "Actualizou um conteúdo",
  "definicoes.atualizado": "Actualizou as definições do site",
  "site.fotografia_hero": "Alterou a fotografia de abertura",
  "site.fotografia_about": "Alterou a fotografia de Sobre nós",
  "equipa.adicionada": "Adicionou um membro à equipa",
  "equipa.removida": "Removeu um membro da equipa",
  "perfil.atualizado": "Atualizou o próprio perfil",
  "perfil.preferencias": "Atualizou as preferências pessoais",
  "perfil.password": "Atualizou a palavra-passe",
  "definicoes.seccoes": "Alterou a visibilidade das secções do site",
  "imoveis.documento_caderneta_predial": "Arquivou a Caderneta Predial",
  "imoveis.documento_certidao_registo": "Arquivou a Certidão do Registo",
  "imoveis.documento_licenca_utilizacao": "Arquivou a Licença de Utilização",
  "imoveis.documento_certificado_energetico": "Arquivou o Certificado Energético",
};

const entityLabels: Record<string, string> = {
  imoveis: "Imóveis",
  contactos: "Contactos",
  agenda: "Agenda",
  conteudos: "Conteúdos",
  definicoes: "Definições",
  user_roles: "Equipa",
  perfil: "Perfil",
};

export function labelForAction(action: string) {
  if (actionLabels[action]) return actionLabels[action];
  if (action.startsWith("imoveis.documento_")) return "Arquivou um documento do imóvel";
  if (action.startsWith("site.fotografia_")) return "Alterou uma fotografia do site";
  return action.replaceAll(".", " · ");
}

export function labelForEntity(entity: string | null) {
  if (!entity) return "Sistema";
  return entityLabels[entity] ?? entity;
}

export function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "EQ";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
}
