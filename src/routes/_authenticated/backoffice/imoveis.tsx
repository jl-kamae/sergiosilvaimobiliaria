import {createFileRoute} from '@tanstack/react-router';
import {BoWorkspace,boOptions} from '@/components/bo-workspace';
export const Route=createFileRoute('/_authenticated/backoffice/imoveis')({
 head:()=>({meta:[{title:'Imóveis — Sérgio Silva Imobiliária'},{name:'description',content:'Gestão reservada: imóveis da Sérgio Silva Imobiliária.'},{property:'og:title',content:'Imóveis — Sérgio Silva Imobiliária'},{property:'og:description',content:'Gestão reservada à equipa da imobiliária.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'},{name:'robots',content:'noindex'}]}),
 loader:async({context})=>{await context.queryClient.ensureQueryData(boOptions('imoveis'));},component:()=> <BoWorkspace resource="imoveis"/>,
});
