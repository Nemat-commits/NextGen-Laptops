import type {Category, Product} from './inventory';
import {normalizeBrand} from './brands';

// Brand collections are intentional; generation collections come from the catalogue.
const brandDefinitions=[
 {slug:'dell-laptops',label:'Dell laptops',kind:'brand',value:'dell'},
 {slug:'hp-laptops',label:'HP laptops',kind:'brand',value:'hp'},
 {slug:'lenovo-laptops',label:'Lenovo laptops',kind:'brand',value:'lenovo'},
 {slug:'microsoft-laptops',label:'Microsoft laptops',kind:'brand',value:'microsoft'},
] as const;
export const collectionPath=(slug:string)=>`/collections/${slug}`;
const ordinal=(n:number)=>`${n}${n%100>=11&&n%100<=13?'th':n%10===1?'st':n%10===2?'nd':n%10===3?'rd':'th'}`;
// Don't infer a generation from a model number alone; it must be explicitly stated.
function cpuGeneration(cpu:string):number|null{
 const match=cpu.match(/\b([1-9]\d?)(st|nd|rd|th)?\s*gen(?:eration)?\b/i);
 if(!match)return null;
 const number=Number(match[1]);
 if(match[2]&&`${number}${match[2].toLowerCase()}`!==ordinal(number))return null;
 return number;
}
export function laptopCollections(products:Product[],categories:Category[]){
 const categoryIds=new Set(categories.filter(c=>['laptop','laptops'].includes(c.slug.trim().toLowerCase())||['laptop','laptops'].includes(c.name.trim().toLowerCase())).map(c=>c.id));
 const laptops=products.filter(p=>p.is_published&&categoryIds.has(p.category_id));
 const brands=brandDefinitions.map(definition=>({definition,products:laptops.filter(p=>normalizeBrand(p.brand)===definition.value)})).filter(collection=>collection.products.length>0);
 const generations=new Map<number,Product[]>();
 for(const product of laptops){const number=cpuGeneration(product.cpu);if(number!==null)generations.set(number,[...(generations.get(number)||[]),product])}
 const generationCollections=[...generations].sort(([a],[b])=>a-b).map(([number,items])=>{
  const gen=ordinal(number);
  return {definition:{slug:`${gen}-generation-laptops`,label:`${gen} generation laptops`,kind:'generation' as const,value:`${gen} gen`},products:items};
 });
 return [...brands,...generationCollections];
}
