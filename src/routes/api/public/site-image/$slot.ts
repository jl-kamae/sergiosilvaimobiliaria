import {createFileRoute} from '@tanstack/react-router';
import {createClient} from '@supabase/supabase-js';
import type {Database} from '@/integrations/supabase/types';
export const Route=createFileRoute('/api/public/site-image/$slot')({server:{handlers:{GET:async({params})=>{
 if(params.slot!=='hero'&&params.slot!=='about')return new Response('Indisponível',{status:404});
 const key=process.env['SUPABASE_PUBLISHABLE_KEY'];const url=process.env['SUPABASE_URL'];if(!key||!url)return new Response('Indisponível',{status:503});
 const client=createClient<Database>(url,key,{auth:{persistSession:false},global:{fetch:(input,init)=>{const h=new Headers(init?.headers);if(key.startsWith('sb_')&&h.get('Authorization')===`Bearer ${key}`)h.delete('Authorization');h.set('apikey',key);return fetch(input,{...init,headers:h});}}});
 const {data}=await client.from('site_settings').select('public_content').eq('id',1).maybeSingle();
 const path=(data?.public_content as Record<string,unknown>|undefined)?.[`${params.slot}_image`];
 if(typeof path!=='string'||!new RegExp(`^site/${params.slot}-[0-9a-f-]{36}\\.(jpg|png|webp)$`).test(path))return new Response('Indisponível',{status:404});
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');const {data:blob,error}=await supabaseAdmin.storage.from('property-photos').download(path);if(error||!blob)return new Response('Indisponível',{status:404});
 return new Response(blob,{headers:{'Content-Type':blob.type,'Cache-Control':'public, max-age=300','X-Content-Type-Options':'nosniff'}});
}}}});
