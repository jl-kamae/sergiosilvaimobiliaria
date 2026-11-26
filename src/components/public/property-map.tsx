import {useEffect,useRef} from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
export type MapProperty={id:string;slug:string;title:string;price:number;operation:string;approx_latitude:number|null;approx_longitude:number|null};
/** Public map; only approximate positions are shown, never the exact address. */
export default function PropertyMap({properties}:{properties:MapProperty[]}){
 const el=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(!el.current)return;const map=L.map(el.current,{scrollWheelZoom:false}).setView([40.537,-7.267],9);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© OpenStreetMap contributors'}).addTo(map);
  const pts:L.LatLngExpression[]=[];
  for(const p of properties){if(p.approx_latitude==null||p.approx_longitude==null)continue;const ll:L.LatLngExpression=[p.approx_latitude,p.approx_longitude];pts.push(ll);
   const price=new Intl.NumberFormat('pt-PT',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(p.price);
   const icon=L.divIcon({className:'',html:`<span class="map-pin">${price}</span>`,iconSize:[0,0]});
   const link=document.createElement('a');link.href=`/imoveis/${encodeURIComponent(p.slug)}`;link.textContent=`${p.title} · ${price}`;link.className='map-link';
   L.marker(ll,{icon,title:p.title}).addTo(map).bindPopup(link);}
  if(pts.length)map.fitBounds(L.latLngBounds(pts),{padding:[40,40],maxZoom:13});
  return ()=>{map.remove();};},[properties]);
 return <div ref={el} className="relative z-0 h-[520px] w-full overflow-hidden rounded-md border border-border" aria-label="Mapa dos imóveis"/>;
}
