import {createFileRoute} from '@tanstack/react-router';
import {BoWorkspace,boOptions} from '@/components/bo-workspace';
export const Route=createFileRoute('/_authenticated/backoffice/definicoes')({
 head:()=>({meta:[{title:'Definições — Sérgio Silva Imobiliária'},{name:'description',content:'Gestão reservada: definições da Sérgio Silva Imobiliária.'},{property:'og:title',content:'Definições — Sérgio Silva Imobiliária'},{property:'og:description',content:'Gestão reservada à equipa da imobiliária.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'},{name:'robots',content:'noindex'}]}),
 loader:async({context})=>{await context.queryClient.ensureQueryData(boOptions('definicoes'));},component:()=> <BoWorkspace resource="definicoes"/>,
});
