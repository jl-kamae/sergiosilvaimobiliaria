import {describe,it,expect} from 'vitest';
import {propertySchema} from '@/lib/bo-models';
import {canAddTeamMember} from '@/lib/roles';
describe('Regras da área reservada',()=>{
 it('o imóvel ignora qualquer dono enviado pelo formulário',()=>{const value=propertySchema.parse({title:'Casa Guarda',reference:'GU-1',slug:'casa-guarda',property_type:'moradia',operation:'venda',status:'publicado',price:195000,rooms:'T3',owner_user_id:'outro-utilizador'});expect(value).not.toHaveProperty('owner_user_id');});
 it('permite uma terceira pessoa mas rejeita a quarta',()=>{expect(canAddTeamMember(['a','b'],'c')).toBe(true);expect(canAddTeamMember(['a','b','c'],'d')).toBe(false);});
 it('adicionar outra função à mesma pessoa não ocupa nova vaga',()=>{expect(canAddTeamMember(['a','a','b','c'],'a')).toBe(true);});
});
