import type {Product} from './inventory';
import {defaultSocialUrls,socialUrl} from './social';
import {discountPercent} from './formatters';

// This is the production domain configured as the Vercel primary domain.
export const siteUrl='https://www.nextgenlaptopsatd.com';
export const siteName='NextGen Laptops';
export const siteDescription='Explore Dell, HP and Lenovo laptops at NextGen Laptops in Abbottabad. Delivery across Pakistan; contact the shop for details.';
export const productPath=(slug:string)=>`/laptops/${encodeURIComponent(slug)}`;

const clean=(value:string|null|undefined)=>value?.trim().replace(/\s+/g,' ')||'';
const shorten=(text:string,limit:number)=>{
 if(text.length<=limit)return text;
 const prefix=text.slice(0,limit-1);
 const boundary=prefix.lastIndexOf(' ');
 return (boundary>limit/2?prefix.slice(0,boundary):prefix).trimEnd()+'…';
};

export function productDescription(product:Product):string{
 const specs=[clean(product.cpu),product.ram_gb!=null?`${product.ram_gb} GB RAM`:null,product.storage_gb!=null?`${product.storage_gb} GB storage`:null].filter(Boolean).join(', ');
 const detail=clean(product.description);
 const text=`${clean(product.title)} price and specs at NextGen Laptops in Abbottabad, Pakistan.${specs?' '+specs+'.':''}${detail?' '+detail:''} Contact the shop for availability.`;
 return shorten(text,160);
}

export function productLabel(product:Product):string{
 const title=clean(product.title);
 const specs=[clean(product.cpu),product.ram_gb!=null?`${product.ram_gb}GB RAM`:null,product.storage_gb!=null?`${product.storage_gb}GB storage`:null]
  .filter((part):part is string=>Boolean(part)&&!title.toLowerCase().includes(part!.toLowerCase()));
 return [title,...specs].join(' | ');
}

export const productTitle=(product:Product)=>{
 const label=productLabel(product),title=clean(product.title);
 return `${title} price in Pakistan${label.length>title.length?label.slice(title.length):''}`;
};

export function productBreadcrumbs(product:Product){
 return {'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[
  {'@type':'ListItem',position:1,name:'Home',item:`${siteUrl}/`},
  {'@type':'ListItem',position:2,name:'Shop',item:`${siteUrl}/shop`},
  {'@type':'ListItem',position:3,name:product.title,item:`${siteUrl}${productPath(product.slug)}`},
 ]};
}

// Only state price, availability and brand that are actually present on the page.
export function productStructuredData(product:Product){
 const images=[product.image_url,...(product.gallery_urls||[])].flatMap(image=>{
  if(!image?.trim())return [];
  try{const parsed=new URL(image.trim(),siteUrl);return parsed.protocol==='https:'?[parsed.toString()]:[]}catch{return []}
 });
 const imageUrls=[...new Set(images)];
 const price=discountPercent(product.price_pkr,product.discount_price_pkr)!==null?product.discount_price_pkr:product.price_pkr;
 const availability=product.stock_status==='out_of_stock'?'https://schema.org/OutOfStock':product.stock_status==='in_stock'||product.stock_status==='low_stock'?'https://schema.org/InStock':undefined;
 return {'@context':'https://schema.org','@type':'Product',name:product.title,description:productDescription(product),url:`${siteUrl}${productPath(product.slug)}`,
  ...(product.brand?.trim()?{brand:{'@type':'Brand',name:product.brand.trim()}}:{}),...(imageUrls.length?{image:imageUrls}:{}),
  ...(price!=null&&Number.isFinite(price)&&price>=0?{offers:{'@type':'Offer',url:`${siteUrl}${productPath(product.slug)}`,price,priceCurrency:'PKR',...(availability?{availability}:{})}}:{})};
}

export function businessStructuredData(){
 const social=[
  socialUrl(process.env.NEXT_PUBLIC_FACEBOOK_URL||defaultSocialUrls.facebook,'facebook'),
  socialUrl(process.env.NEXT_PUBLIC_INSTAGRAM_URL||defaultSocialUrls.instagram,'instagram'),
  socialUrl(process.env.NEXT_PUBLIC_TIKTOK_URL||defaultSocialUrls.tiktok,'tiktok'),
 ].filter(Boolean);
 return {'@context':'https://schema.org','@graph':[
  {'@type':'WebSite','@id':`${siteUrl}/#website`,url:siteUrl,name:siteName},
  {'@type':'Organization','@id':`${siteUrl}/#organization`,name:siteName,url:siteUrl,description:siteDescription,logo:`${siteUrl}/brand/nextgen-logo.webp`,telephone:'+92-321-5744034',address:{'@type':'PostalAddress',addressLocality:'Abbottabad',addressRegion:'Khyber Pakhtunkhwa',addressCountry:'PK'},sameAs:social},
 ]};
}
