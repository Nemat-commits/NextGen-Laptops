import type {Product} from './inventory';
import {defaultSocialUrls,socialUrl} from './social';
import {discountPercent} from './formatters';

// This is the production domain configured as the Vercel primary domain.
export const siteUrl='https://www.nextgenlaptopsatd.com';
export const siteName='NextGen Laptops';
export const siteDescription='Explore laptops at NextGen Laptops in Abbottabad. Browse Dell, HP and Lenovo, or talk to the shop on WhatsApp.';
export const productPath=(slug:string)=>`/laptops/${encodeURIComponent(slug)}`;

export function productDescription(product:Product):string{
 const description=product.description?.trim().replace(/\s+/g,' ');
 if(description)return description.length>160?description.slice(0,157).trimEnd()+'…':description;
 const specs=[product.cpu?.trim(),product.ram_gb!=null?`${product.ram_gb} GB RAM`:null,product.storage_gb!=null?`${product.storage_gb} GB storage`:null].filter(Boolean).join(', ');
 const text=`${product.title}${specs?' — '+specs:''}. Explore this product at NextGen Laptops in Abbottabad; contact the shop for details.`;
 return text.length>160?text.slice(0,157).trimEnd()+'…':text;
}

export function productTitle(product:Product):string{
 const title=product.title.trim();
 const specs=[product.cpu?.trim(),product.ram_gb!=null?`${product.ram_gb}GB RAM`:null,product.storage_gb!=null?`${product.storage_gb}GB storage`:null]
  .filter((part):part is string=>Boolean(part)&&!title.toLowerCase().includes(part!.toLowerCase()));
 return [title,...specs].join(' | ');
}

// Only state price, availability and brand that are actually present on the page.
export function productStructuredData(product:Product){
 const image=product.image_url?.trim();let imageUrl:string|undefined;
 if(image)try{const parsed=new URL(image,siteUrl);if(parsed.protocol==='https:')imageUrl=parsed.toString()}catch{}
 const price=discountPercent(product.price_pkr,product.discount_price_pkr)!==null?product.discount_price_pkr:product.price_pkr;
 const availability=product.stock_status==='out_of_stock'?'https://schema.org/OutOfStock':product.stock_status==='in_stock'||product.stock_status==='low_stock'?'https://schema.org/InStock':undefined;
 return {'@context':'https://schema.org','@type':'Product',name:product.title,description:productDescription(product),url:`${siteUrl}${productPath(product.slug)}`,
  ...(product.brand?.trim()?{brand:{'@type':'Brand',name:product.brand.trim()}}:{}),...(imageUrl?{image:[imageUrl]}:{}),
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
