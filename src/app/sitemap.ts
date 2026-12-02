import type {MetadataRoute} from 'next';
import {catalog} from '@/lib/catalog';
import {productPath,siteUrl} from '@/lib/seo';
import {collectionPath,laptopCollections} from '@/lib/collections';

// Build from the current public catalogue, not demo inventory or drafts.
export const dynamic='force-dynamic';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const {products,categories,demo,error}=await catalog();
 if(error)throw new Error('Cannot generate sitemap while the catalogue is unavailable');
 return [
  {url:`${siteUrl}/`},
  {url:`${siteUrl}/shop`},
  {url:`${siteUrl}/about`},
  ...(demo?[]:laptopCollections(products,categories).map(({definition})=>({url:`${siteUrl}${collectionPath(definition.slug)}`}))),
  ...(demo?[]:products.filter(p=>p.is_published).map(p=>({url:`${siteUrl}${productPath(p.slug)}`}))),
 ];
}
