import {z} from 'zod';
export const resources=['imoveis','contactos','agenda','conteudos','definicoes'] as const;
export type Resource=typeof resources[number];
export type Field={key:string;label:string;type?:'number'|'textarea'|'email'|'datetime-local'|'checkbox';options?:string[];required?:boolean};
export const labels:Record<Resource,string>={imoveis:'Imóveis',contactos:'Contactos',agenda:'Agenda',conteudos:'Conteúdos',definicoes:'Definições'};
export const contentTextFields:Field[]=[
 {key:'hero_kicker',label:'Abertura · linha pequena (ex.: Sede na Guarda · Todo o país)'},{key:'hero_title',label:'Abertura · frase inspiradora principal'},{key:'hero_text',label:'Abertura · texto',type:'textarea'},{key:'hero_button',label:'Abertura · texto do botão'},
 {key:'value1_title',label:'Valor 1 · título'},{key:'value1_text',label:'Valor 1 · texto'},{key:'value2_title',label:'Valor 2 · título'},{key:'value2_text',label:'Valor 2 · texto'},{key:'value3_title',label:'Valor 3 · título'},{key:'value3_text',label:'Valor 3 · texto'},
 {key:'showcase_kicker',label:'Imóveis · linha pequena'},{key:'showcase_title',label:'Imóveis · título'},{key:'showcase_text',label:'Imóveis · texto'},
 {key:'quote',label:'Frase inspiradora intermédia'},{key:'quote_caption',label:'Frase intermédia · assinatura'},
 {key:'about_title',label:'Sobre nós · título'},{key:'about_text',label:'Sobre nós · texto',type:'textarea'},{key:'about_text_2',label:'Sobre nós · segundo parágrafo',type:'textarea'},
 {key:'contact_kicker',label:'Contactos · linha pequena'},{key:'contact_title',label:'Contactos · título'},{key:'contact_text',label:'Contactos · texto',type:'textarea'},
 {key:'sell_hero_kicker',label:'Vender · abertura · linha pequena'},{key:'sell_hero_title',label:'Vender · abertura · frase principal'},{key:'sell_hero_text',label:'Vender · abertura · texto',type:'textarea'},{key:'sell_hero_button',label:'Vender · abertura · texto do botão'},
 {key:'sell_why_kicker',label:'Vender · porquê · linha pequena'},{key:'sell_why_title',label:'Vender · porquê · título'},{key:'sell_why_text',label:'Vender · porquê · texto',type:'textarea'},
 {key:'sell_form_kicker',label:'Vender · simulador · linha pequena'},{key:'sell_form_title',label:'Vender · simulador · título'},{key:'sell_form_text',label:'Vender · simulador · texto',type:'textarea'},
];
/** Interruptores do site público (true = secção oculta). Geridos no painel dedicado. */
export const contentFlagFields:Field[]=[
 {key:'hide_values',label:'Faixa de valores («Pessoas antes de imóveis…»)',type:'checkbox'},
 {key:'hide_quote',label:'Frase inspiradora intermédia',type:'checkbox'},
 {key:'hide_about',label:'Secção «Sobre nós»',type:'checkbox'},
 {key:'hide_buyer_alert',label:'«Não encontrou o que procura?» (alerta de comprador)',type:'checkbox'},
 {key:'hide_testimonials',label:'«Confiança» (testemunhos)',type:'checkbox'},
 {key:'hide_sold',label:'«Resultados» (imóveis vendidos recentemente)',type:'checkbox'},
];
export const socialKeys=['facebook','instagram','linkedin','tiktok','youtube'] as const;
export const fields:Record<Resource,Field[]>={
 imoveis:[{key:'title',label:'Título',required:true},{key:'property_type',label:'Tipo',options:['apartamento','moradia','terreno','loja','escritorio']},{key:'operation',label:'Operação',options:['venda','arrendamento']},{key:'status',label:'Estado',options:['rascunho','publicado','reservado','vendido','arquivado']},{key:'price',label:'Preço (€)',type:'number',required:true},{key:'agent_id',label:'Consultor responsável'},{key:'rooms',label:'Tipologia'},{key:'bathrooms',label:'Casas de banho',type:'number'},{key:'area_util',label:'Área útil (m²)',type:'number'},{key:'area_bruta',label:'Área bruta (m²)',type:'number'},{key:'year',label:'Ano',type:'number'},{key:'energy_certificate',label:'Certificado energético'},{key:'council',label:'Concelho'},{key:'district',label:'Distrito'},{key:'zone',label:'Freguesia / zona'},{key:'address',label:'Morada'},{key:'description_pt',label:'Descrição',type:'textarea'}],
 contactos:[{key:'name',label:'Nome',required:true},{key:'email',label:'Email',type:'email'},{key:'phone',label:'Telefone'},{key:'status',label:'Fase do funil',options:['novo','contactado','visita_agendada','proposta','fechado','perdido']},{key:'source',label:'Origem',options:['telefone','email','formulario','whatsapp','redes_sociais','outro']},{key:'assigned_user_id',label:'Consultor responsável'},{key:'message',label:'Mensagem / observações',type:'textarea'},{key:'consent',label:'Consentimento para tratamento dos dados',type:'checkbox'}],
 agenda:[{key:'property_id',label:'Imóvel',required:true},{key:'lead_id',label:'Contacto'},{key:'scheduled_at',label:'Data e hora',type:'datetime-local',required:true},{key:'status',label:'Estado',options:['pendente','confirmada','realizada','cancelada']},{key:'notes',label:'Notas',type:'textarea'}],
 conteudos:[{key:'title',label:'Título',required:true},{key:'content_md',label:'Texto',type:'textarea'},{key:'seo_title',label:'Título para pesquisa'},{key:'seo_description',label:'Descrição para pesquisa',type:'textarea'},{key:'published',label:'Publicado',type:'checkbox'}],
 /** Flags ficam no painel dedicado (não no formulário de texto) para não se perderem ao guardar. */
 definicoes:[{key:'company_name',label:'Nome da imobiliária',required:true},{key:'tagline',label:'Slogan'},{key:'address',label:'Morada'},{key:'phone',label:'Telefone'},{key:'email',label:'Email',type:'email'},{key:'whatsapp',label:'WhatsApp'},...contentTextFields,{key:'facebook',label:'Facebook'},{key:'instagram',label:'Instagram'},{key:'linkedin',label:'LinkedIn'},{key:'tiktok',label:'TikTok'},{key:'youtube',label:'YouTube'}],
};
const optionalText=z.string().max(20000).nullable().default(null);
const optionalNumber=z.number().nonnegative().nullable().default(null);
export const propertySchema=z.object({title:z.string().min(1).max(250),property_type:z.string().max(80),operation:z.enum(['venda','arrendamento']),status:z.enum(['rascunho','publicado','reservado','vendido','arquivado']),price:z.number().nonnegative(),agent_id:z.string().uuid().nullable().optional().default(null),rooms:z.string().max(30),bathrooms:optionalNumber,area_util:optionalNumber,area_bruta:optionalNumber,year:optionalNumber,energy_certificate:optionalText,council:optionalText,district:optionalText,zone:optionalText,address:optionalText,description_pt:optionalText});
export const leadSchema=z.object({name:z.string().min(1).max(200),email:z.union([z.string().email(),z.literal(''),z.null()]).default(null),phone:optionalText,status:z.enum(['novo','contactado','visita_agendada','proposta','fechado','perdido']),source:z.enum(['telefone','email','formulario','whatsapp','redes_sociais','outro']),assigned_user_id:z.string().uuid().nullable().optional().default(null),message:optionalText,consent:z.boolean()});
export const visitSchema=z.object({property_id:z.string().uuid(),lead_id:z.string().uuid().nullable().default(null),scheduled_at:z.string().datetime(),status:z.enum(['pendente','confirmada','realizada','cancelada']),notes:optionalText});
export const pageSchema=z.object({title:z.string().min(1).max(250),content_md:optionalText,seo_title:optionalText,seo_description:optionalText,published:z.boolean()});
export const settingsSchema=z.object({company_name:z.string().min(1).max(200),tagline:optionalText,address:optionalText,phone:optionalText,email:z.string().email(),whatsapp:optionalText,
 ...Object.fromEntries(contentTextFields.map(f=>[f.key,optionalText])),...Object.fromEntries(contentFlagFields.map(f=>[f.key,z.boolean().default(false)])),...Object.fromEntries(socialKeys.map(k=>[k,optionalText]))});
/** Splits validated settings into table columns, social links and public page content. */
export function splitSettings(v:Record<string,unknown>){const socials:Record<string,string>={};const content:Record<string,string|boolean>={};const columns:Record<string,unknown>={};
 for(const [k,val] of Object.entries(v)){if((socialKeys as readonly string[]).includes(k))socials[k]=typeof val==='string'?val:'';else if(contentTextFields.some(f=>f.key===k))content[k]=typeof val==='string'?val:'';else if(contentFlagFields.some(f=>f.key===k))content[k]=val===true;else columns[k]=val;}
 return {columns,socials,content};}

/** Turns a title into a page address: lowercase, no accents, words joined by hyphens. */
export function slugify(text:string){return text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,80)||'pagina';}
/** Next system reference (SSI-101, SSI-102…) given the references already in use. */
export function nextReference(existing:readonly string[]){const max=existing.reduce((m,r)=>{const n=/^SSI-(\d+)$/.exec(r);return n?Math.max(m,Number(n[1])):m;},100);return `SSI-${max+1}`;}
