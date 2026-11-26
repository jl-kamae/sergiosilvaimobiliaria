import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {requireSupabaseAuth} from '@/integrations/supabase/auth-middleware';
import {resources,propertySchema,leadSchema,visitSchema,pageSchema,settingsSchema,splitSettings} from './bo-models';
const resourceSchema=z.object({resource:z.enum(resources)});
export const getBoData=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).inputValidator(resourceSchema).handler(async({context,data})=>{
 const {data:staff}=await context.supabase.rpc('is_staff');if(!staff)throw new Error('Acesso reservado à equipa.');
 let rows:Record<string,unknown>[]=[];
 switch(data.resource){
 case 'imoveis':{const r=await context.supabase.from('properties').select('*,property_media(id,url,caption)').order('created_at',{ascending:false});if(r.error)throw new Error('Não foi possível carregar os imóveis.');rows=r.data;break;}
 case 'contactos':{const r=await context.supabase.from('leads').select('*').order('created_at',{ascending:false});if(r.error)throw new Error('Não foi possível carregar contactos.');rows=r.data;break;}
 case 'agenda':{const r=await context.supabase.from('visits').select('*,properties(title),leads(name)').order('scheduled_at');if(r.error)throw new Error('Não foi possível carregar visitas.');rows=r.data;break;}
 case 'conteudos':{const r=await context.supabase.from('content_pages').select('*').order('title');if(r.error)throw new Error('Não foi possível carregar conteúdos.');rows=r.data;break;}
 case 'definicoes':{const r=await context.supabase.from('site_settings').select('*').eq('id',1).single();if(r.error)throw new Error('Não foi possível carregar definições.');const social=r.data.socials as Record<string,unknown>;const content=r.data.public_content as Record<string,unknown>;rows=[{...r.data,...social,...content}];break;}}
 const [properties,leads,audit]=await Promise.all([context.supabase.from('properties').select('id,title'),context.supabase.from('leads').select('id,name'),context.supabase.from('audit_log').select('id,action,entity,created_at').order('created_at',{ascending:false}).limit(20)]);
 return {rowsJson:JSON.stringify(rows),properties:properties.data??[],leads:leads.data??[],audit:audit.data??[]};
});
export const saveBoRecord=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({resource:z.enum(resources),id:z.union([z.string().uuid(),z.literal('1')]).optional(),values:z.record(z.string(),z.unknown())})).handler(async({context,data})=>{
 const {data:staff}=await context.supabase.rpc('is_staff');if(!staff)throw new Error('Acesso reservado.');let id=data.id??'';
 switch(data.resource){
 case 'imoveis':{const value=propertySchema.parse(data.values);const query=data.id?context.supabase.from('properties').update(value).eq('id',data.id):context.supabase.from('properties').insert({...value,owner_user_id:context.userId});const r=await query.select('id').single();if(r.error)throw new Error('Não foi possível guardar. Verifique a referência e o endereço.');id=r.data.id;break;}
 case 'contactos':{const value=leadSchema.parse(data.values);const query=data.id?context.supabase.from('leads').update(value).eq('id',data.id):context.supabase.from('leads').insert({...value,assigned_user_id:context.userId});const r=await query.select('id').single();if(r.error)throw new Error('Não foi possível guardar o contacto.');id=r.data.id;break;}
 case 'agenda':{const value=visitSchema.parse(data.values);const query=data.id?context.supabase.from('visits').update(value).eq('id',data.id):context.supabase.from('visits').insert(value);const r=await query.select('id').single();if(r.error)throw new Error('Não foi possível guardar a visita.');id=r.data.id;break;}
 case 'conteudos':{const value=pageSchema.parse(data.values);const query=data.id?context.supabase.from('content_pages').update(value).eq('id',data.id):context.supabase.from('content_pages').insert(value);const r=await query.select('id').single();if(r.error)throw new Error('Não foi possível guardar o conteúdo.');id=r.data.id;break;}
 case 'definicoes':{const {data:admin}=await context.supabase.rpc('is_admin');if(!admin)throw new Error('Só o administrador pode alterar as definições.');const {columns,socials,content}=splitSettings(settingsSchema.parse(data.values));const {data:cur}=await context.supabase.from('site_settings').select('public_content').eq('id',1).single();const prev=(cur?.public_content??{}) as Record<string,unknown>;for(const k of ['hero_image','about_image'])if(typeof prev[k]==='string')content[k]=String(prev[k]);const r=await context.supabase.from('site_settings').update({...(columns as {company_name:string;email:string}),socials,public_content:content}).eq('id',1);if(r.error)throw new Error('Não foi possível guardar definições.');id='1';break;}}
 await context.supabase.from('audit_log').insert({user_id:context.userId,action:`${data.resource}.${data.id?'atualizado':'criado'}`,entity:data.resource,entity_id:id});return {id};
});
export const addPropertyPhoto=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({propertyId:z.string().uuid(),path:z.string().max(500),caption:z.string().max(250),primary:z.boolean(),order:z.number().int().nonnegative()})).handler(async({context,data})=>{
 const {data:p}=await context.supabase.from('properties').select('id,owner_user_id').eq('id',data.propertyId).single();if(!p)throw new Error('Imóvel indisponível.');const {data:allowed}=p.owner_user_id?await context.supabase.rpc('can_edit_property',{_owner:p.owner_user_id}):await context.supabase.rpc('is_property_manager');if(!allowed)throw new Error('Sem permissão.');if(!data.path.startsWith(`${data.propertyId}/`))throw new Error('Fotografia inválida.');const id=crypto.randomUUID();const {error}=await context.supabase.from('property_media').insert({id,property_id:data.propertyId,url:`/api/public/photos/${id}`,caption:data.path,is_primary:data.primary,sort_order:data.order});if(error)throw new Error('Não foi possível associar fotografia.');return {id};
});

export const removePropertyPhoto=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.string().uuid()})).handler(async({context,data})=>{
 const {data:media}=await context.supabase.from('property_media').select('id,caption,url,properties(owner_user_id)').eq('id',data.id).single();if(!media)throw new Error('Fotografia indisponível.');const owner=media.properties?.owner_user_id;const {data:allowed}=owner?await context.supabase.rpc('can_edit_property',{_owner:owner}):await context.supabase.rpc('is_property_manager');if(!allowed)throw new Error('Sem permissão.');
 if(media.url.startsWith('/api/public/photos/')&&media.caption){const {supabaseAdmin}=await import('@/integrations/supabase/client.server');const {error}=await supabaseAdmin.storage.from('property-photos').remove([media.caption]);if(error)throw new Error('Não foi possível remover o ficheiro.');}
 const {error}=await context.supabase.from('property_media').delete().eq('id',data.id);if(error)throw new Error('Não foi possível remover fotografia.');return {ok:true};
});
