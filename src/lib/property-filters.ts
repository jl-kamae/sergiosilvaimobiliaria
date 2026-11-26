export type PropertyFilters={operacao:string;tipo:string;concelho:string;tipologia:string;precoMax:number;vista:string};
export const emptyFilters:PropertyFilters={operacao:'',tipo:'',concelho:'',tipologia:'',precoMax:0,vista:'lista'};
type Filterable={operation:string;property_type?:string|null;council:string|null;rooms:string;price:number};
/** Applies the public search filters; empty values mean "any". */
export function filterProperties<T extends Filterable>(list:T[],f:PropertyFilters):T[]{
 return list.filter(p=>(!f.operacao||p.operation===f.operacao)&&(!f.tipo||p.property_type===f.tipo)&&(!f.concelho||p.council===f.concelho)
  &&(!f.tipologia||(f.tipologia==='T4+'?/^[TV]([4-9]|\d{2})/.test(p.rooms):p.rooms.replace(/^V/,'T')===f.tipologia))&&(!f.precoMax||p.price<=f.precoMax));
}
