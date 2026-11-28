import type {MetadataRoute} from 'next';
import {catalog} from '@/lib/catalog';
import {productPath,siteUrl} from '@/lib/seo';

// Build from the current public catalogue, not demo inventory or drafts.
export const dynamic='force-dynamic';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const {products,demo,error}=await catalog();
 if(error)throw new Error('Cannot generate sitemap while the catalogue is unavailable');
 return [
  {url:`${siteUrl}/`},
  {url:`${siteUrl}/shop`},
  {url:`${siteUrl}/about`},
  ...(demo?[]:products.filter(p=>p.is_published).map(p=>({url:`${siteUrl}${productPath(p.slug)}`}))),
 ];
}
