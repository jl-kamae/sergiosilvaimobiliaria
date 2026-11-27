import {createServerFn} from "@tanstack/react-start";
import {createClient} from "@supabase/supabase-js";
import {z} from "zod";
import type {Database} from "@/integrations/supabase/types";
export const getPublicProperty=createServerFn({method:"GET"}).inputValidator(z.object({slug:z.string().min(1).max(200)})).handler(async({data})=>{
 const key=process.env['SUPABASE_PUBLISHABLE_KEY']; const url=process.env['SUPABASE_URL']; if(!key||!url) throw new Error("Serviço indisponível");
 const client=createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers);if(key.startsWith('sb_')&&headers.get('Authorization')===`Bearer ${key}`)headers.delete('Authorization');headers.set('apikey',key);return fetch(input,{...init,headers});}}});
 const result=await client.from('properties').select('id,title,slug,reference,price,previous_price,operation,property_type,rooms,bathrooms,area_util,area_bruta,year,energy_certificate,zone,council,district,description_pt,features,property_media(id,url,caption,is_primary,sort_order,kind),team_members(name,job_title,phone,email)').eq('slug',data.slug).eq('status','publicado').maybeSingle();
 if(result.error) throw new Error('Não foi possível carregar o imóvel.');
 const {publicFeatures}=await import('@/lib/property-ops');
 const {extractMediaMeta}=await import('@/lib/property-media-meta');
 const {extractI18n}=await import('@/lib/property-i18n');
 const mediaMeta=result.data?extractMediaMeta(result.data.features):{video_url:'',tour_url:''};
 const i18n=result.data?extractI18n(result.data.features):{title_en:'',description_en:''};
 const property=result.data?{...result.data,features:publicFeatures(result.data.features),property_media:(result.data.property_media??[]).filter(m=>m.kind!=='documento'),mediaMeta,i18n}:null;
 const settings=await client.from('site_settings').select('phone,email,whatsapp,address,company_name').eq('id',1).maybeSingle(); return {property,settings:settings.data};
});
