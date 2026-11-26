import {createFileRoute} from '@tanstack/react-router';
import {createClient} from '@supabase/supabase-js';
import type {Database} from '@/integrations/supabase/types';
export const Route=createFileRoute('/api/public/photos/$id')({server:{handlers:{GET:async({params})=>{
 if(!/^[0-9a-f-]{36}$/i.test(params.id))return new Response('Indisponível',{status:404});
 const key=process.env['SUPABASE_PUBLISHABLE_KEY'];const url=process.env['SUPABASE_URL'];if(!key||!url)return new Response('Indisponível',{status:503});
 const client=createClient<Database>(url,key,{auth:{persistSession:false},global:{fetch:(input,init)=>{const h=new Headers(init?.headers);if(key.startsWith('sb_')&&h.get('Authorization')===`Bearer ${key}`)h.delete('Authorization');h.set('apikey',key);return fetch(input,{...init,headers:h});}}});
 const {data:media}=await client.from('property_media').select('caption,properties!inner(status)').eq('id',params.id).eq('properties.status','publicado').maybeSingle();
 if(!media?.caption||!media.caption.match(/^[0-9a-f-]{36}\/[0-9a-f-]+\.(jpg|png|webp)$/i))return new Response('Indisponível',{status:404});
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');const {data:blob,error}=await supabaseAdmin.storage.from('property-photos').download(media.caption);if(error||!blob)return new Response('Indisponível',{status:404});return new Response(blob,{headers:{'Content-Type':blob.type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
}}}});
