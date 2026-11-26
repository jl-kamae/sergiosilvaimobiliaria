import {describe,it,expect} from 'vitest';
import {filterProperties,emptyFilters} from '@/lib/property-filters';
const list=[{id:'a',operation:'venda',property_type:'moradia',council:'Guarda',rooms:'V4',price:300000},{id:'b',operation:'arrendamento',property_type:'apartamento',council:'Guarda',rooms:'T2',price:700},{id:'c',operation:'venda',property_type:'apartamento',council:'Covilhã',rooms:'T2',price:150000}];
describe('Filtros do site',()=>{
 it('sem filtros mostra todos',()=>expect(filterProperties(list,emptyFilters)).toHaveLength(3));
 it('filtra por venda e preço máximo',()=>expect(filterProperties(list,{...emptyFilters,operacao:'venda',precoMax:200000}).map(p=>p.id)).toEqual(['c']));
 it('T4+ inclui moradias V4',()=>expect(filterProperties(list,{...emptyFilters,tipologia:'T4+'}).map(p=>p.id)).toEqual(['a']));
});
