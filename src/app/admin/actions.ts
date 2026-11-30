'use server';
import {redirect} from 'next/navigation';
import {revalidatePath,revalidateTag} from 'next/cache';
import {PUBLIC_CATALOG_TAG} from '@/lib/cache-tags';
import {supabase,configured} from '@/lib/supabase';
import {requireAdmin} from '@/lib/admin';
import {validateProduct,type ProductFormState} from '@/lib/product-validation';
import {productSlugBase} from '@/lib/product-slug';

/** Run only after a confirmed write; the catalogue is used by related products too. */
function invalidatePublicCatalog(){revalidateTag(PUBLIC_CATALOG_TAG);revalidatePath('/');revalidatePath('/shop');revalidatePath('/laptops/[slug]','page')}

export async function login(form:FormData){
 if(!configured())redirect('/admin/login?error=configuration');
 const db=await supabase();
 const {error}=await db.auth.signInWithPassword({email:String(form.get('email')||'').trim(),password:String(form.get('password')||'')});
 if(error)redirect(error.status===429?'/admin/login?error=rate-limit':'/admin/login?error=login');
 redirect('/admin');
}
export async function logout(){const db=await supabase();await db.auth.signOut();redirect('/admin/login')}

export type ProductVisibilityState={message:string;ok:boolean};
export async function setProductVisibility(_previous:ProductVisibilityState,form:FormData):Promise<ProductVisibilityState>{
 const db=await requireAdmin();
 const id=String(form.get('id')||'').trim(),revision=String(form.get('revision')||'').trim(),change=String(form.get('change')||'');
 if(!id||id.length>128||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(revision))return {ok:false,message:'This product may have changed. Refresh the list and try again.'};
 const changes:Record<string,{is_published?:boolean;is_featured?:boolean}>={shop_on:{is_published:true},shop_off:{is_published:false},featured_on:{is_featured:true},featured_off:{is_featured:false}};
 if(!Object.hasOwn(changes,change))return {ok:false,message:'Invalid visibility change. Refresh and try again.'};
 const values=changes[change];
 const {data,error}=await db.from('products').update(values).eq('id',id).eq('revision',revision).select('id,slug');
 if(error)return {ok:false,message:'Could not confirm the change. Refresh the list before trying again.'};
 if(!data?.length)return {ok:false,message:'This product changed or was removed. Refresh the list before trying again.'};
 invalidatePublicCatalog();revalidatePath('/admin/products');if(data[0].slug)revalidatePath('/laptops/'+data[0].slug);
 return {ok:true,message:'Visibility updated.'};
}
export async function createCategory(form:FormData){
 const db=await requireAdmin();const name=String(form.get('name')||'').trim();const slug=name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 if(!name||!slug||name.length>100)redirect('/admin/categories?error=invalid');
 const {error}=await db.from('categories').insert({name,slug});
 if(error)redirect(error.code==='23505'?'/admin/categories?error=duplicate':'/admin/categories?error=save');
 invalidatePublicCatalog();redirect('/admin/categories');
}
export async function deleteCategory(form:FormData){
 const db=await requireAdmin();const id=String(form.get('id')||'').trim();if(!id)redirect('/admin/categories?error=delete');
 const {data,error}=await db.from('categories').delete().eq('id',id).select('id');
 if(error)redirect(error.code==='23503'?'/admin/categories?error=in-use':'/admin/categories?error=delete');
 if(!data?.length)redirect('/admin/categories?error=missing');
 invalidatePublicCatalog();redirect('/admin/categories');
}
function failure(message:string,errors:ProductFormState['errors']={}):ProductFormState{return {message,errors}}
export async function saveProduct(_previous:ProductFormState,form:FormData):Promise<ProductFormState>{
 const db=await requireAdmin();const id=String(form.get('id')||'').trim();
 const revision=String(form.get('revision')||'').trim();
 const automaticSlug=!id&&!String(form.get('slug')||'').trim();
 const slugBase=productSlugBase(String(form.get('title')||''),String(form.get('cpu')||''),String(form.get('ram_gb')||''),String(form.get('storage_gb')||''));
 const makeSlug=()=>`${slugBase}-${crypto.randomUUID().slice(0,8)}`;
 if(automaticSlug)form.set('slug',makeSlug());
 const {values:v,numbers:n,errors,photos,galleryForm,indexForm}=validateProduct(form);
 if(Object.keys(errors).length)return failure('Please correct the highlighted fields. If you selected a photo, select it again before saving.',errors);
 const fail=(message:string,fieldErrors:ProductFormState['errors']={})=>failure(message+(photos.some(photo=>photo.file)?' Please select the photos again before saving.':''),fieldErrors);
 if(id&&!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(revision))return fail('This edit form is out of date. Copy any changes, then refresh the page before saving.');
 let oldSlug:string|undefined,existingImages:string[]=[];
 if(id){
  const {data,error}=await db.from('products').select('id,slug,revision,image_url,gallery_urls').eq('id',id).maybeSingle();
  if(error)return fail('Could not load the product. Please try again.');
  if(!data)return fail('This product no longer exists. Return to Products and refresh the list.');
  if(data.revision!==revision)return fail('This product was changed by someone else. Copy your changes, refresh the page, and review the latest version before saving.');
  oldSlug=data.slug;existingImages=[data.image_url,...(data.gallery_urls||[])].filter((url):url is string=>typeof url==='string'&&!!url);
 }
 if(indexForm&&photos.some(photo=>photo.existingIndex!==null&&!existingImages[photo.existingIndex]))return fail('The product photos changed. Refresh the page before saving.',{image_file:'Photo selection is no longer valid.'});
 const uploadedPaths:string[]=[],images:string[]=[];
 const cleanupUploads=async()=>{if(uploadedPaths.length){const cleanup=await db.storage.from('product-images').remove(uploadedPaths);if(cleanup.error)console.error('Could not clean up unused uploads')}};
 for(const photo of photos){
  if(!photo.file){images.push(indexForm?existingImages[photo.existingIndex!]:photo.url);continue}
  const file=photo.file,ext=file.type==='image/webp'?'webp':file.type==='image/png'?'png':'jpg';
  const uploadedPath=`${crypto.randomUUID()}.${ext}`;
  const {error}=await db.storage.from('product-images').upload(uploadedPath,file,{contentType:file.type,upsert:false});
  if(error){await cleanupUploads();return fail('A photo could not be uploaded. Check your connection and try again.',{image_file:'Photo upload failed.'})}
  uploadedPaths.push(uploadedPath);images.push(db.storage.from('product-images').getPublicUrl(uploadedPath).data.publicUrl);
 }
 const image=images[0]||null;
 const item={title:v.title,slug:v.slug,category_id:v.category_id,brand:v.brand,cpu:v.cpu,ram_gb:n.ram_gb,storage_gb:n.storage_gb,quantity:n.quantity??0,price_pkr:n.price_pkr,discount_price_pkr:n.discount_price_pkr,stock_status:v.stock_status==='unconfirmed'?'unconfirmed':(n.quantity===0?'out_of_stock':'in_stock'),is_published:v.is_published,is_featured:v.is_featured,description:v.description,condition:v.condition||null,image_url:image,...(form.has('image_source')?{image_source:v.image_source||null}:!id?{image_source:null}:{}),...(galleryForm?{gallery_urls:images.slice(1)}:{})};
 let {data,error}=await (id?db.from('products').update(item).eq('id',id).eq('revision',revision):db.from('products').insert(item)).select('id');
 // The database remains the arbiter: retry a generated slug collision, including concurrent inserts.
 for(let attempt=0;automaticSlug&&error?.code==='23505'&&/slug/i.test(`${error.message||''} ${error.details||''}`)&&attempt<3;attempt++){
  item.slug=makeSlug();v.slug=item.slug;({data,error}=await db.from('products').insert(item).select('id'));
 }
 if(error){
  // A database constraint error guarantees the write was rejected. Never remove
  // a file on an ambiguous network failure: the product might have been saved.
  if(error.code?.startsWith('23'))await cleanupUploads();
  const detail=`${error.message||''} ${error.details||''}`;
  if(error.code==='23505'&&/products_unique_configuration/i.test(detail))return fail('This product configuration already exists. Edit the existing listing and update its quantity instead.',{title:'This name, processor, RAM and storage combination is already listed.'});
  if(error.code==='23505'&&/slug/i.test(detail))return fail('This URL slug is already used by another product. Choose a different slug.',{slug:'This URL slug is already in use.'});
  if(error.code==='23505')return fail('A product with the same URL or configuration already exists. Check the existing listings before trying again.');
  if(error.code==='23503')return fail('The selected category is no longer available. Refresh this page and choose another category.',{category_id:'This category no longer exists.'});
  if(error.code==='23514'||error.code==='22003'||error.code==='22P02')return fail('Some values could not be saved. Check the price, quantity and specifications and try again.');
  return fail('The product could not be confirmed as saved. Check the product list before retrying; if you selected a photo, select it again.');
 }
 if(!data?.length){await cleanupUploads();return fail('This product was changed or removed while you were editing. Copy your changes, then refresh the product list before retrying.')}
 invalidatePublicCatalog();revalidatePath('/laptops/'+v.slug);if(oldSlug&&oldSlug!==v.slug)revalidatePath('/laptops/'+oldSlug);redirect('/admin/products');
}
export async function deleteProduct(form:FormData){
 const db=await requireAdmin();const id=String(form.get('id')||'').trim(),revision=String(form.get('revision')||'').trim();if(!id||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(revision))redirect('/admin/products?error=stale');
 const {data,error}=await db.from('products').delete().eq('id',id).eq('revision',revision).select('id,slug');
 if(error)redirect('/admin/products?error=delete');if(!data?.length)redirect('/admin/products?error=stale');
 invalidatePublicCatalog();if(data[0].slug)revalidatePath('/laptops/'+data[0].slug);redirect('/admin/products');
}
