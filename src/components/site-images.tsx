import {useState} from 'react';
import {useServerFn} from '@tanstack/react-start';
import {useQueryClient} from '@tanstack/react-query';
import {toast} from 'sonner';
import {Upload,RotateCcw} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {setSiteImage} from '@/lib/site-images.functions';
import hero from '@/assets/casa-jardim.jpg.asset.json';
import interior from '@/assets/interior-casa.jpg.asset.json';
const slots=[{slot:'hero',label:'Fotografia de abertura',fallback:hero.url},{slot:'about',label:'Fotografia de «Sobre nós»',fallback:interior.url}] as const;
const toBase64=(f:File)=>new Promise<string>((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]??'');r.onerror=rej;r.readAsDataURL(f);});
export function SiteImages({row}:{row:Record<string,unknown>|undefined}){
 const save=useServerFn(setSiteImage);const cache=useQueryClient();const [busy,setBusy]=useState<string|null>(null);
 async function run(slot:'hero'|'about',file?:File){if(file&&file.size>10*1024*1024){toast.error('A fotografia tem de ter até 10 MB.');return;}setBusy(slot);try{await save({data:file?{slot,type:file.type as 'image/jpeg',dataBase64:await toBase64(file)}:{slot}});toast.success(file?'Fotografia atualizada no site.':'Reposta a fotografia original.');await cache.invalidateQueries();}catch(e){toast.error(e instanceof Error?e.message:'Não foi possível guardar.');}finally{setBusy(null);}}
 return <section className="mb-8 rounded-md border border-border bg-card p-6"><h2 className="text-2xl">Fotografias do site</h2><p className="mt-1 text-sm text-muted-foreground">JPG, PNG ou WebP até 10 MB. Prefira fotografias horizontais e luminosas.</p>
 <div className="mt-5 grid gap-6 sm:grid-cols-2">{slots.map(s=>{const path=row?.[`${s.slot}_image`];const custom=typeof path==='string'&&path.length>0;const src=custom?`/api/public/site-image/${s.slot}?v=${encodeURIComponent(path)}`:s.fallback;return <div key={s.slot}><p className="mb-2 text-sm font-medium">{s.label}</p><img src={src} alt={s.label} className="aspect-[16/9] w-full rounded-md object-cover"/><p className="mt-2 text-xs text-muted-foreground">{custom?'Fotografia sua':'Fotografia ilustrativa (original)'}</p><div className="mt-3 flex flex-wrap gap-2"><Button asChild variant="outline" size="sm" disabled={busy!==null}><label htmlFor={`img-${s.slot}`} className="cursor-pointer"><Upload/>{busy===s.slot?'A enviar…':'Trocar fotografia'}</label></Button><input id={`img-${s.slot}`} aria-label={`Trocar ${s.label}`} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)void run(s.slot,f);}}/>{custom&&<Button variant="ghost" size="sm" disabled={busy!==null} onClick={()=>void run(s.slot)}><RotateCcw/>Repor original</Button>}</div></div>;})}</div></section>;
}
