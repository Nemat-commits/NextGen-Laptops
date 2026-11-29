import type {Product} from './inventory';
export const normalizeBrand=(value:string)=>value.trim().replace(/\s+/g,' ').toLocaleLowerCase('en');
export const brandHref=(brand:string)=>'/shop?'+new URLSearchParams({brand}).toString();
// Logos are optional presentation: unknown or newly added brands still render by name.
const brandLogos:Readonly<Record<string,string>>={
 acer:'/brand-logos/acer.svg',apple:'/brand-logos/apple.svg',asus:'/brand-logos/asus.svg',
 dell:'/brand-logos/dell.svg',hp:'/brand-logos/hp.svg',huawei:'/brand-logos/huawei.svg',
 lenovo:'/brand-logos/lenovo.svg',lg:'/brand-logos/lg.svg',microsoft:'/brand-logos/microsoft.svg',
 msi:'/brand-logos/msi.svg',razer:'/brand-logos/razer.svg',samsung:'/brand-logos/samsung.svg',toshiba:'/brand-logos/toshiba.svg',
};
export function brandLogo(brand:string,variant:'mono'|'color'='mono'):string|null{
 const key=normalizeBrand(brand);
 if(!Object.prototype.hasOwnProperty.call(brandLogos,key))return null;
 return variant==='color'?brandLogos[key].replace('/brand-logos/','/brand-logos/color/'):brandLogos[key];
}
/** Brands are taken from published products; case and extra spaces do not create duplicates. */
export function availableBrands(products:Product[]):string[]{
 const unique=new Map<string,string>();
 for(const p of products){if(!p.is_published)continue;const label=p.brand.trim().replace(/\s+/g,' '),key=normalizeBrand(label);if(key&&!unique.has(key))unique.set(key,label)}
 return [...unique.values()].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
}
