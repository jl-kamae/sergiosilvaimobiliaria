/** Versão e histórico do produto (semver). Atualizar sempre que se fecha feat/fix/breaking. */

export const APP_VERSION = "1.7.0";

export type ChangeKind = "major" | "minor" | "patch";
export type ChangeItemType = "feat" | "fix" | "improve";

export type ChangelogRelease = {
  version: string;
  date: string;
  kind: ChangeKind;
  title: string;
  summary: string;
  items: { type: ChangeItemType; text: string }[];
};

export const kindLabels: Record<ChangeKind, { label: string; hint: string }> = {
  major: {
    label: "MAJOR",
    hint: "Mudanças grandes ou incompatíveis com versões anteriores.",
  },
  minor: {
    label: "MINOR",
    hint: "Novas funcionalidades que mantêm a compatibilidade.",
  },
  patch: {
    label: "PATCH",
    hint: "Correções de erros e falhas, mantendo a compatibilidade.",
  },
};

export const itemTypeLabels: Record<ChangeItemType, string> = {
  feat: "Novidade",
  fix: "Correção",
  improve: "Melhoria",
};

/** Releases mais recentes primeiro. */
export const changelog: ChangelogRelease[] = [
  {
    version: "1.7.0",
    date: "2026-11-27",
    kind: "minor",
    title: "Site público bilingue PT / EN",
    summary: "Interface pública em português e inglês, com deteção do browser, seletor PT|EN e textos EN nos imóveis.",
    items: [
      { type: "feat", text: "Deteção automática da língua do browser e persistência da escolha (localStorage + cookie)." },
      { type: "feat", text: "Seletor PT | EN no cabeçalho das páginas públicas." },
      { type: "feat", text: "Dicionário de interface (menus, filtros, formulários, rodapé, RGPD, simulador)." },
      { type: "feat", text: "Título e descrição em inglês nos imóveis (features) com geração IA no backoffice." },
    ],
  },
  {
    version: "1.6.2",
    date: "2026-11-27",
    kind: "patch",
    title: "Todos os emails Auth com a marca",
    summary: "Os 6 templates Auth passam a usar o design dourado/champagne da imobiliária.",
    items: [
      { type: "improve", text: "Templates Auth: confirmação, convite, magic link, alteração de email, recuperação e reautenticação." },
      { type: "feat", text: "Pré-visualização completa de Auth + app em /backoffice/emails." },
    ],
  },
  {
    version: "1.6.1",
    date: "2026-11-27",
    kind: "patch",
    title: "Recuperação de palavra-passe com branding",
    summary: "Template Auth de marca, pré-visualização no backoffice e envio branded quando disponível.",
    items: [
      { type: "fix", text: "Email de recuperação deixa de depender só do template genérico Auth." },
      { type: "feat", text: "Pré-visualização dos templates de email em /backoffice/emails." },
      { type: "improve", text: "Template Auth Lovable/Supabase com identidade dourada/champagne." },
    ],
  },
  {
    version: "1.6.0",
    date: "2026-11-27",
    kind: "minor",
    title: "Emails profissionais e confirmações ao cliente",
    summary: "Templates de marca para a equipa e confirmação automática em avaliação, visita e alerta.",
    items: [
      { type: "feat", text: "Confirmação automática ao cliente após pedido de avaliação ou visita." },
      { type: "feat", text: "Confirmação automática também no alerta de procura." },
      { type: "improve", text: "Templates HTML de email redesenhados com a identidade da imobiliária." },
    ],
  },
  {
    version: "1.5.0",
    date: "2026-11-27",
    kind: "minor",
    title: "Conta pessoal e histórico de versões",
    summary: "Perfil e preferências separados, e changelog visível na área da equipa.",
    items: [
      { type: "feat", text: "Página dedicada de perfil com dados pessoais e palavra-passe." },
      { type: "feat", text: "Página dedicada de preferências com interruptores independentes." },
      { type: "feat", text: "Versão do produto na barra lateral e página de changelog." },
      { type: "fix", text: "Corrigida a formatação dos interruptores ativos." },
    ],
  },
  {
    version: "1.4.0",
    date: "2026-11-27",
    kind: "minor",
    title: "Site dinâmico e conformidade",
    summary: "Controlo fino das secções públicas, anti-spam e alinhamentos na pesquisa.",
    items: [
      { type: "feat", text: "Painel para ligar/desligar secções do site público." },
      { type: "feat", text: "Honeypot e textos RGPD nos formulários públicos." },
      { type: "improve", text: "Validação reforçada entre fotos públicas e documentos privados." },
      { type: "fix", text: "Caixas de área alinhadas com os filtros da pesquisa." },
      { type: "fix", text: "Erros de tipos no site e no menu móvel." },
    ],
  },
  {
    version: "1.3.0",
    date: "2026-11-27",
    kind: "minor",
    title: "CRM, relatórios e site de conversão",
    summary: "Backoffice operacional completo e reforço do site público.",
    items: [
      { type: "feat", text: "CRM com notas, tarefas e atribuição de consultores." },
      { type: "feat", text: "Testemunhos, imóveis vendidos, relatórios e feed XML para portais." },
      { type: "feat", text: "RGPD, cookies, favoritos, lightbox, visitas e SEO no site." },
      { type: "improve", text: "Dashboard, funil e cards de imóveis redesenhados." },
    ],
  },
  {
    version: "1.2.0",
    date: "2026-11-26",
    kind: "minor",
    title: "Angariação e ferramentas de venda",
    summary: "Avaliação gratuita, CMI, documentos e presença nacional.",
    items: [
      { type: "feat", text: "Página Vender com avaliação gratuita e alerta de comprador." },
      { type: "feat", text: "CMI, documentos privados, propostas e assistente de texto." },
      { type: "improve", text: "Zona de atuação alargada a todo o país." },
      { type: "feat", text: "Simulador, partilha social e folheto PDF na ficha." },
    ],
  },
  {
    version: "1.1.0",
    date: "2026-11-25",
    kind: "minor",
    title: "Base do site e da área da equipa",
    summary: "Catálogo público, agenda, textos editáveis e identidade visual.",
    items: [
      { type: "feat", text: "Catálogo com filtros, mapa e referências automáticas." },
      { type: "feat", text: "Agenda completa e edição dos textos do site público." },
      { type: "feat", text: "Troca das fotografias de abertura e Sobre nós." },
    ],
  },
  {
    version: "1.0.0",
    date: "2026-11-20",
    kind: "major",
    title: "Lançamento da plataforma",
    summary: "Primeira versão estável do site e do backoffice Sérgio Silva Imobiliária.",
    items: [
      { type: "feat", text: "Site público com imóveis, contactos e identidade da marca." },
      { type: "feat", text: "Área da equipa com autenticação e gestão de imóveis." },
    ],
  },
];

export function latestVersion() {
  return changelog[0]?.version ?? APP_VERSION;
}
