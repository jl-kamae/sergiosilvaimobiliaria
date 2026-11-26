import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {requireSupabaseAuth} from '@/integrations/supabase/auth-middleware';
const input=z.object({slot:z.enum(['hero','about']),type:z.enum(['image/jpeg','image/png','image/webp']).optional(),dataBase64:z.string().max(14_000_000).optional()});
/** Admin-only: replaces (or resets when no data) a large public-site photo. */
export const setSiteImage=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(input).handler(async({context,data})=>{
 const {data:admin}=await context.supabase.rpc('is_admin');if(!admin)throw new Error('Só o administrador pode mudar as fotografias do site.');
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {data:row,error:readError}=await supabaseAdmin.from('site_settings').select('public_content').eq('id',1).single();if(readError)throw new Error('Não foi possível ler as definições.');
 const content={...(row.public_content as Record<string,unknown>)};const key=`${data.slot}_image`;const old=typeof content[key]==='string'?String(content[key]):null;
 if(data.dataBase64&&data.type){const bytes=Uint8Array.from(atob(data.dataBase64),c=>c.charCodeAt(0));if(bytes.byteLength>10*1024*1024)throw new Error('A fotografia tem de ter até 10 MB.');
  const ext=data.type==='image/png'?'png':data.type==='image/webp'?'webp':'jpg';const path=`site/${data.slot}-${crypto.randomUUID()}.${ext}`;
  const up=await supabaseAdmin.storage.from('property-photos').upload(path,bytes,{contentType:data.type});if(up.error)throw new Error('Não foi possível enviar a fotografia.');content[key]=path;}
 else delete content[key];
 const {error}=await supabaseAdmin.from('site_settings').update({public_content:content as never}).eq('id',1);if(error)throw new Error('Não foi possível guardar.');
 if(old)await supabaseAdmin.storage.from('property-photos').remove([old]);
 await context.supabase.from('audit_log').insert({user_id:context.userId,action:`site.fotografia_${data.slot}`,entity:'definicoes',entity_id:'1'});return {ok:true};
});
