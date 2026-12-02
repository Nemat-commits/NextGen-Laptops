import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import ProductCard from '@/components/ProductCard';
import {catalog} from '@/lib/catalog';
import {collectionPath,laptopCollections} from '@/lib/collections';

export const dynamic='force-dynamic';
type Props={params:Promise<{slug:string}>};
async function collectionFor(slug:string){
 const data=await catalog();
 if(data.error)throw new Error('Catalog temporarily unavailable');
 return {...data,collection:laptopCollections(data.products,data.categories).find(item=>item.definition.slug===slug)};
}
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {slug}=await params;const {collection}=await collectionFor(slug);
 if(!collection)return {title:'Collection not found',robots:{index:false,follow:false}};
 const label=collection.definition.label;
 const title=collection.definition.kind==='generation'?`${label.replace(/laptops$/, 'laptop')} prices in Abbottabad & Pakistan`:`${label} prices in Pakistan`;
 const description=`Compare ${label} at NextGen Laptops in Abbottabad. View current configurations and prices; contact the shop about delivery across Pakistan.`;
 return {title,description,alternates:{canonical:collectionPath(slug)},openGraph:{title:`${title} | NextGen Laptops`,description,url:collectionPath(slug)}};
}
export default async function CollectionPage({params}:Props){
 const {slug}=await params;const {collection,categories,demo}=await collectionFor(slug);
 if(!collection)notFound();
 const label=collection.definition.label;
 return <main className="wrap collection-page">
  <nav className="product-breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/shop">Shop</Link><span aria-hidden="true">/</span><span aria-current="page">{label}</span></nav>
  <div className="collection-intro"><div className="eyebrow">NEXTGEN / THE COLLECTION</div><h1>{label} in Pakistan</h1><p>Compare {label} and listed prices at NextGen Laptops in Abbottabad. We deliver across Pakistan; contact the shop to confirm availability, delivery details and the exact configuration.</p></div>
  {demo&&<div className="notice">Inventory preview · Please confirm prices and availability with the shop.</div>}
  <div className="grid shop-grid collection-grid">{collection.products.map(product=><ProductCard key={product.id} product={product} categories={categories}/>)}</div>
  <Link className="text-link collection-back" href="/shop">Explore the full collection →</Link>
 </main>;
}
