import type {Category, Product} from './inventory';
import {normalizeBrand} from './brands';
import {generation} from './filters';

// Only create indexable collections for real, published laptop inventory.
const definitions=[
 {slug:'dell-laptops',label:'Dell laptops',kind:'brand',value:'dell'},
 {slug:'hp-laptops',label:'HP laptops',kind:'brand',value:'hp'},
 {slug:'lenovo-laptops',label:'Lenovo laptops',kind:'brand',value:'lenovo'},
 {slug:'microsoft-laptops',label:'Microsoft laptops',kind:'brand',value:'microsoft'},
 {slug:'10th-generation-laptops',label:'10th generation laptops',kind:'generation',value:'10th gen'},
 {slug:'11th-generation-laptops',label:'11th generation laptops',kind:'generation',value:'11th gen'},
 {slug:'12th-generation-laptops',label:'12th generation laptops',kind:'generation',value:'12th gen'},
] as const;
export type CollectionDefinition=(typeof definitions)[number];
export const collectionPath=(slug:string)=>`/collections/${slug}`;
export function laptopCollections(products:Product[],categories:Category[]){
 const categoryIds=new Set(categories.filter(c=>['laptop','laptops'].includes(c.slug.trim().toLowerCase())||['laptop','laptops'].includes(c.name.trim().toLowerCase())).map(c=>c.id));
 const laptops=products.filter(p=>p.is_published&&categoryIds.has(p.category_id));
 return definitions.map(definition=>({definition,products:laptops.filter(p=>definition.kind==='brand'?normalizeBrand(p.brand)===definition.value:generation(p.cpu)===definition.value)})).filter(collection=>collection.products.length>0);
}
