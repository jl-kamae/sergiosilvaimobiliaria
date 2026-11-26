import {describe,it,expect} from 'vitest';
import {propertySchema} from '@/lib/bo-models';
import {canAddTeamMember} from '@/lib/roles';
describe('Regras da área reservada',()=>{
 it('o imóvel ignora qualquer dono enviado pelo formulário',()=>{const value=propertySchema.parse({title:'Casa Guarda',reference:'GU-1',slug:'casa-guarda',property_type:'moradia',operation:'venda',status:'publicado',price:195000,rooms:'T3',owner_user_id:'outro-utilizador'});expect(value).not.toHaveProperty('owner_user_id');});
 it('permite uma terceira pessoa mas rejeita a quarta',()=>{expect(canAddTeamMember(['a','b'],'c')).toBe(true);expect(canAddTeamMember(['a','b','c'],'d')).toBe(false);});
 it('adicionar outra função à mesma pessoa não ocupa nova vaga',()=>{expect(canAddTeamMember(['a','a','b','c'],'a')).toBe(true);});
});
import {slugify,nextReference} from '@/lib/bo-models';
describe('Campos automáticos',()=>{
 it('a referência é gerada pelo sistema a seguir à maior existente',()=>{expect(nextReference(['SSI-102','SSI-117','QA-GUARDA'])).toBe('SSI-118');expect(nextReference([])).toBe('SSI-101');});
 it('o endereço da página vem do título sem acentos',()=>{expect(slugify('Moradia T3 na Guarda — Sé')).toBe('moradia-t3-na-guarda-se');});
});
