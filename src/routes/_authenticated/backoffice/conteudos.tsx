import {createFileRoute} from '@tanstack/react-router';
import {BoWorkspace,boOptions} from '@/components/bo-workspace';
export const Route=createFileRoute('/_authenticated/backoffice/conteudos')({
 head:()=>({meta:[{title:'Conteúdos — Sérgio Silva Imobiliária'},{name:'description',content:'Gestão reservada: conteúdos da Sérgio Silva Imobiliária.'},{property:'og:title',content:'Conteúdos — Sérgio Silva Imobiliária'},{property:'og:description',content:'Gestão reservada à equipa da imobiliária.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'},{name:'robots',content:'noindex'}]}),
 loader:async({context})=>{await context.queryClient.ensureQueryData(boOptions('conteudos'));},component:()=> <BoWorkspace resource="conteudos"/>,
});
