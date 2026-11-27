import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {requireSupabaseAuth} from '@/integrations/supabase/auth-middleware';
import {resources,propertySchema,leadSchema,visitSchema,pageSchema,settingsSchema,splitSettings,slugify,nextReference} from './bo-models';
const resourceSchema=z.object({resource:z.enum(resources)});
export const getBoData=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).inputValidator(resourceSchema).handler(async({context,data})=>{
 const {data:staff}=await context.supabase.rpc('is_staff');if(!staff)throw new Error('Acesso reservado à equipa.');
 let rows:Record<string,unknown>[]=[];
 switch(data.resource){
 case 'imoveis':{const r=await context.supabase.from('properties').select('*,property_media(id,url,caption,kind,is_primary,sort_order)').order('created_at',{ascending:false});if(r.error)throw new Error('Não foi possível carregar os imóveis.');rows=r.data;break;}
 case 'contactos':{const r=await context.supabase.from('leads').select('*').order('created_at',{ascending:false});if(r.error)throw new Error('Não foi possível carregar contactos.');rows=r.data;break;}
 case 'agenda':{const r=await context.supabase.from('visits').select('*,properties(title),leads(name)').order('scheduled_at');if(r.error)throw new Error('Não foi possível carregar visitas.');rows=r.data;break;}
 case 'conteudos':{const r=await context.supabase.from('content_pages').select('*').order('title');if(r.error)throw new Error('Não foi possível carregar conteúdos.');rows=r.data;break;}
 case 'definicoes':{const r=await context.supabase.from('site_settings').select('*').eq('id',1).single();if(r.error)throw new Error('Não foi possível carregar definições.');const social=r.data.socials as Record<string,unknown>;const content=r.data.public_content as Record<string,unknown>;rows=[{...r.data,...social,...content}];break;}}
 const [properties,leads,teamMembers,staffProfiles]=await Promise.all([
  context.supabase.from('properties').select('id,title'),
  context.supabase.from('leads').select('id,name'),
  context.supabase.from('team_members').select('id,name').order('sort_order'),
  context.supabase.from('profiles').select('id,display_name').order('display_name'),
 ]);
 return {rowsJson:JSON.stringify(rows),properties:properties.data??[],leads:leads.data??[],teamMembers:teamMembers.data??[],staffProfiles:staffProfiles.data??[]};
});
export const saveBoRecord=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({resource:z.enum(resources),id:z.union([z.string().uuid(),z.literal('1')]).optional(),values:z.record(z.string(),z.unknown())})).handler(async({context,data})=>{
 const {data:staff}=await context.supabase.rpc('is_staff');if(!staff)throw new Error('Acesso reservado.');let id=data.id??'';
 switch(data.resource){
 case 'imoveis':{
  const {extractOps,mergeFeatures,emptyOps}=await import('./property-ops');
  const {extractMediaMeta,mergeMediaMeta,emptyMediaMeta}=await import('./property-media-meta');
  const {extractI18n,mergeI18n,emptyI18n}=await import('./property-i18n');
  const opsRaw=data.values['ops'];
  const mediaRaw=data.values['media'];
  const i18nRaw=data.values['i18n'];
  const value=propertySchema.parse(data.values);
  let features=Array.isArray(data.values['features'])?data.values['features']:undefined;
  const current=data.id?(await context.supabase.from('properties').select('features').eq('id',data.id).maybeSingle()).data?.features:[];
  if(opsRaw&&typeof opsRaw==='object'){
   const prev=extractOps(current);
   const incoming=opsRaw as Record<string,unknown>;
   features=mergeFeatures(features??(Array.isArray(current)?current.filter(x=>typeof x==='string'):[]),{
    ...emptyOps(),
    ...prev,
    owner_name:typeof incoming['owner_name']==='string'?incoming['owner_name']:prev.owner_name,
    owner_email:typeof incoming['owner_email']==='string'?incoming['owner_email']:prev.owner_email,
    owner_phone:typeof incoming['owner_phone']==='string'?incoming['owner_phone']:prev.owner_phone,
    owner_nif:typeof incoming['owner_nif']==='string'?incoming['owner_nif']:prev.owner_nif,
    contract_type:incoming['contract_type']==='exclusividade'||incoming['contract_type']==='sem_exclusividade'||incoming['contract_type']===''?incoming['contract_type'] as 'exclusividade'|'sem_exclusividade'|'':prev.contract_type,
    commission_percent:typeof incoming['commission_percent']==='number'?incoming['commission_percent']:incoming['commission_percent']===null?null:prev.commission_percent,
    contract_expires_at:typeof incoming['contract_expires_at']==='string'?incoming['contract_expires_at']:incoming['contract_expires_at']===null?null:prev.contract_expires_at,
    proposals:Array.isArray(incoming['proposals'])?incoming['proposals'] as typeof prev.proposals:prev.proposals,
   });
  }
  const mediaIncoming=mediaRaw&&typeof mediaRaw==='object'?mediaRaw as Record<string,unknown>:null;
  const prevMedia=extractMediaMeta(current);
  features=mergeMediaMeta(features??(Array.isArray(current)?current.filter(x=>typeof x==='string'):[]),{
   ...emptyMediaMeta(),
   ...prevMedia,
   video_url:typeof mediaIncoming?.['video_url']==='string'?String(mediaIncoming['video_url']):prevMedia.video_url,
   tour_url:typeof mediaIncoming?.['tour_url']==='string'?String(mediaIncoming['tour_url']):prevMedia.tour_url,
  });
  const prevI18n=extractI18n(current);
  const i18nIncoming=i18nRaw&&typeof i18nRaw==='object'?i18nRaw as Record<string,unknown>:null;
  features=mergeI18n(features??(Array.isArray(current)?current.filter(x=>typeof x==='string'):[]),{
   ...emptyI18n(),
   ...prevI18n,
   title_en:typeof i18nIncoming?.['title_en']==='string'?String(i18nIncoming['title_en']):prevI18n.title_en,
   description_en:typeof i18nIncoming?.['description_en']==='string'?String(i18nIncoming['description_en']):prevI18n.description_en,
  });
  const coords=await approxCoords([value.zone,value.council,value.district].filter(Boolean).join(', '));const geo=coords?{approx_latitude:coords.lat,approx_longitude:coords.lng}:{};
  let payload:import("@/integrations/supabase/types").TablesUpdate<"properties">={...value,...geo,...(features?{features}:{}),agent_id:value.agent_id||null};let r;
  if(data.id){
   const existing=await context.supabase.from('properties').select('price,previous_price').eq('id',data.id).maybeSingle();
   const oldPrice=existing.data?Number(existing.data.price):null;
   if(oldPrice!=null&&oldPrice!==value.price){
    payload={...payload,previous_price:oldPrice};
    await context.supabase.from('property_price_history').insert({property_id:data.id,price:value.price,previous_price:oldPrice,changed_by:context.userId});
   }
   r=await context.supabase.from('properties').update(payload).eq('id',data.id).select('id').single();
  }
  else{const {data:refs}=await context.supabase.from('properties').select('reference');const reference=nextReference((refs??[]).map(x=>x.reference));r=await context.supabase.from('properties').insert({...(payload as import("@/integrations/supabase/types").TablesInsert<"properties">),reference,slug:`${slugify(value.title)}-${reference.toLowerCase()}`,owner_user_id:context.userId}).select('id').single();}
  if(r.error)throw new Error('Não foi possível guardar o imóvel. Tente novamente.');id=r.data.id;break;}
 case 'contactos':{
  const value=leadSchema.parse(data.values);
  const assigned=value.assigned_user_id||(data.id?null:context.userId);
  const query=data.id?context.supabase.from('leads').update({...value,assigned_user_id:value.assigned_user_id||null}).eq('id',data.id):context.supabase.from('leads').insert({...value,assigned_user_id:assigned});
  const r=await query.select('id').single();if(r.error)throw new Error('Não foi possível guardar o contacto.');id=r.data.id;break;}
 case 'agenda':{const value=visitSchema.parse(data.values);const query=data.id?context.supabase.from('visits').update(value).eq('id',data.id):context.supabase.from('visits').insert(value);const r=await query.select('id').single();if(r.error)throw new Error('Não foi possível guardar a visita.');id=r.data.id;break;}
 case 'conteudos':{const value=pageSchema.parse(data.values);let r;if(data.id)r=await context.supabase.from('content_pages').update(value).eq('id',data.id).select('id').single();else{const base=slugify(value.title);const {data:taken}=await context.supabase.from('content_pages').select('slug').like('slug',`${base}%`);const used=new Set((taken??[]).map(x=>x.slug));let slug=base;for(let i=2;used.has(slug);i++)slug=`${base}-${i}`;r=await context.supabase.from('content_pages').insert({...value,slug}).select('id').single();}if(r.error)throw new Error('Não foi possível guardar o conteúdo.');id=r.data.id;break;}
 case 'definicoes':{const {data:admin}=await context.supabase.rpc('is_admin');if(!admin)throw new Error('Só o administrador pode alterar as definições.');const {columns,socials,content}=splitSettings(settingsSchema.parse(data.values));const {contentFlagFields}=await import('./bo-models');for(const flag of contentFlagFields){if(!(flag.key in data.values))delete content[flag.key];}const {data:cur}=await context.supabase.from('site_settings').select('public_content').eq('id',1).single();const prev=(cur?.public_content??{}) as Record<string,unknown>;const merged:Record<string,unknown>={...prev,...content};for(const k of ['hero_image','about_image'])if(typeof prev[k]==='string')merged[k]=String(prev[k]);const r=await context.supabase.from('site_settings').update({...(columns as {company_name:string;email:string}),socials,public_content:merged as import("@/integrations/supabase/types").Json}).eq('id',1);if(r.error)throw new Error('Não foi possível guardar definições.');id='1';break;}}
 await context.supabase.from('audit_log').insert({user_id:context.userId,action:`${data.resource}.${data.id?'atualizado':'criado'}`,entity:data.resource,entity_id:id});return {id};
});

/** Liga/desliga secções da página inicial sem alterar textos ou contactos. */
export const updateSectionVisibility=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({
 hide_values:z.boolean(),
 hide_quote:z.boolean(),
 hide_about:z.boolean(),
 hide_buyer_alert:z.boolean(),
 hide_testimonials:z.boolean(),
 hide_sold:z.boolean(),
})).handler(async({context,data})=>{
 const {data:admin}=await context.supabase.rpc('is_admin');if(!admin)throw new Error('Só o administrador pode alterar as definições.');
 const {data:cur}=await context.supabase.from('site_settings').select('public_content').eq('id',1).single();
 const prev=(cur?.public_content??{}) as Record<string,unknown>;
 const public_content={...prev,...data};
 const {error}=await context.supabase.from('site_settings').update({public_content}).eq('id',1);
 if(error)throw new Error('Não foi possível guardar a visibilidade das secções.');
 await context.supabase.from('audit_log').insert({user_id:context.userId,action:'definicoes.seccoes',entity:'definicoes',entity_id:'1',meta:data});
 return {ok:true as const};
});
export const addPropertyPhoto=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({propertyId:z.string().uuid(),path:z.string().max(500),caption:z.string().max(250),primary:z.boolean(),order:z.number().int().nonnegative()})).handler(async({context,data})=>{
 const {data:p}=await context.supabase.from('properties').select('id,owner_user_id').eq('id',data.propertyId).single();if(!p)throw new Error('Imóvel indisponível.');const {data:allowed}=p.owner_user_id?await context.supabase.rpc('can_edit_property',{_owner:p.owner_user_id}):await context.supabase.rpc('is_property_manager');if(!allowed)throw new Error('Sem permissão.'); const {assertPhotoUploadPath}=await import('./storage-integrity');assertPhotoUploadPath(data.propertyId,data.path);const id=crypto.randomUUID();const {error}=await context.supabase.from('property_media').insert({id,property_id:data.propertyId,url:`/api/public/photos/${id}`,caption:data.path,is_primary:data.primary,sort_order:data.order,kind:'foto'});if(error)throw new Error('Não foi possível associar fotografia.');return {id};
});

export const addPropertyDocument=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({propertyId:z.string().uuid(),path:z.string().max(500),docKind:z.enum(['caderneta_predial','certidao_registo','licenca_utilizacao','certificado_energetico'])})).handler(async({context,data})=>{
 const {data:p}=await context.supabase.from('properties').select('id,owner_user_id').eq('id',data.propertyId).single();if(!p)throw new Error('Imóvel indisponível.');
 const {data:allowed}=p.owner_user_id?await context.supabase.rpc('can_edit_property',{_owner:p.owner_user_id}):await context.supabase.rpc('is_property_manager');if(!allowed)throw new Error('Sem permissão.');
 const {assertDocumentUploadPath}=await import('./storage-integrity');assertDocumentUploadPath(data.propertyId,data.path);
 const id=crypto.randomUUID();
 const {error}=await context.supabase.from('property_media').insert({id,property_id:data.propertyId,url:`/api/staff/documents/${id}`,caption:data.path,is_primary:false,sort_order:0,kind:'documento'});
 if(error)throw new Error('Não foi possível associar o documento.');
 await context.supabase.from('audit_log').insert({user_id:context.userId,action:`imoveis.documento_${data.docKind}`,entity:'imoveis',entity_id:data.propertyId,meta:{docKind:data.docKind,mediaId:id}});
 return {id};
});

export const removePropertyPhoto=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.string().uuid()})).handler(async({context,data})=>{
 const {data:media}=await context.supabase.from('property_media').select('id,caption,url,properties(owner_user_id)').eq('id',data.id).single();if(!media)throw new Error('Fotografia indisponível.');const owner=media.properties?.owner_user_id;const {data:allowed}=owner?await context.supabase.rpc('can_edit_property',{_owner:owner}):await context.supabase.rpc('is_property_manager');if(!allowed)throw new Error('Sem permissão.');
 if(media.url.startsWith('/api/public/photos/')&&media.caption){const {supabaseAdmin}=await import('@/integrations/supabase/client.server');const {error}=await supabaseAdmin.storage.from('property-photos').remove([media.caption]);if(error)throw new Error('Não foi possível remover o ficheiro.');}
 const {error}=await context.supabase.from('property_media').delete().eq('id',data.id);if(error)throw new Error('Não foi possível remover fotografia.');return {ok:true};
});

/** Approximate map position for a place (zone/council), rounded so the exact address is never exposed. */
async function approxCoords(place:string):Promise<{lat:number;lng:number}|null>{if(!place)return null;try{const res=await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=pt&q=${encodeURIComponent(place)}`,{headers:{'User-Agent':'SergioSilvaImobiliaria/1.0 (sergiojcsilva@hotmail.com)'}});if(!res.ok)return null;const j=await res.json() as {lat:string;lon:string}[];const f=j[0];if(!f)return null;return {lat:Math.round(Number(f.lat)*1000)/1000,lng:Math.round(Number(f.lon)*1000)/1000};}catch{return null;}}
