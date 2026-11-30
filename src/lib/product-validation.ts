export type ProductValues={title:string;slug:string;category_id:string;brand:string;cpu:string;ram_gb:string;storage_gb:string;price_pkr:string;discount_price_pkr:string;quantity:string;stock_status:string;condition:string;description:string;image_url:string;image_source:string;is_published:boolean;is_featured:boolean};
export type ProductField=keyof ProductValues|'image_file';
export type ProductFormState={message:string;errors:Partial<Record<ProductField,string>>};
export const initialProductFormState:ProductFormState={message:'',errors:{}};
const statuses=['unconfirmed','automatic','in_stock','low_stock','out_of_stock'];
const maxInteger=2147483647;
export function validateProduct(form:FormData){
 const text=(key:string)=>String(form.get(key)||'').trim();
 const values:ProductValues={title:text('title'),slug:text('slug').toLowerCase(),category_id:text('category_id'),brand:text('brand'),cpu:text('cpu'),ram_gb:text('ram_gb'),storage_gb:text('storage_gb'),price_pkr:text('price_pkr'),discount_price_pkr:text('discount_price_pkr'),quantity:text('quantity'),stock_status:text('stock_status'),condition:text('condition'),description:text('description'),image_url:text('image_url'),image_source:text('image_source'),is_published:form.get('is_published')==='on',is_featured:form.get('is_featured')==='on'};
 const errors:ProductFormState['errors']={};
 if(!values.title)errors.title='Enter a product name.';else if(values.title.length>200)errors.title='Keep the product name under 200 characters.';
 if(!values.slug)errors.slug='Enter a URL slug.';else if(values.slug.length>200||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(values.slug))errors.slug='Use lowercase letters, numbers and single hyphens, with no spaces or hyphen at either end.';
 if(!values.category_id)errors.category_id='Choose a category.';
 for(const [key,label] of [['brand','Brand'],['cpu','Processor'],['condition','Condition']] as const)if(values[key].length>200)errors[key]=`${label} must be 200 characters or fewer.`;
 if(values.description.length>10000)errors.description='Keep the description under 10,000 characters.';
 const numbers={} as Record<'ram_gb'|'storage_gb'|'price_pkr'|'discount_price_pkr'|'quantity',number|null>;
 for(const [key,label] of [['ram_gb','RAM'],['storage_gb','Storage'],['price_pkr','Price'],['discount_price_pkr','Discount price'],['quantity','Quantity']] as const){
  const value=values[key];const n=value===''?null:Number(value);numbers[key]=n;
  if(value!==''&&(!/^\d+$/.test(value)||!Number.isSafeInteger(n)||n!>maxInteger))errors[key]=`${label} must be a whole number from 0 to ${maxInteger.toLocaleString('en-PK')}.`;
 }
 if(values.quantity==='')errors.quantity='Enter the number of units available, or 0 if none.';
 if(!errors.price_pkr&&!errors.discount_price_pkr&&numbers.discount_price_pkr!==null&&(numbers.price_pkr===null||numbers.discount_price_pkr>=numbers.price_pkr))errors.discount_price_pkr='Enter an original price first; the discount price must be lower than it.';
 if(!statuses.includes(values.stock_status))errors.stock_status='Choose a valid availability status.';
 const validImageUrl=(value:string)=>{
  if(/^\/products\/[a-z0-9-]+\.webp$/.test(value))return true;
  try{const url=new URL(value);return value.length<=2048&&url.protocol==='https:'&&!url.username&&!url.password}catch{return false}
 };
 if(values.image_source){try{const url=new URL(values.image_source);if(values.image_source.length>2048||url.protocol!=='https:'||url.username||url.password)throw Error()}catch{errors.image_source='Manufacturer image source URL must be a valid HTTPS link.'}}
 const galleryForm=form.has('photo_order');
 const indexForm=form.get('photo_mode')==='existing_index';
 const usedExisting=new Set<number>();
 const order=galleryForm?String(form.get('photo_order')||'').split(',').map(Number):[0];
 if(galleryForm&&(order.length!==3||new Set(order).size!==3||order.some(n=>!Number.isInteger(n)||n<0||n>2)))errors.image_file='Invalid photo order. Refresh and try again.';
 const photos=order.filter(n=>Number.isInteger(n)&&n>=0&&n<=2).map(slot=>{
  const suffix=slot===0?'':`_${slot}`;
  const url=indexForm?'':text('image_url'+suffix);
  const reference=indexForm?text(`photo_existing_${slot}`):'';
  const existingIndex=reference===''?null:Number(reference);
  if(indexForm&&reference!==''&&(!/^[0-2]$/.test(reference)||usedExisting.has(existingIndex!)))errors.image_file='Invalid photo selection. Refresh and try again.';
  if(existingIndex!==null)usedExisting.add(existingIndex);
  if(url&&!validImageUrl(url))errors.image_file='Each photo URL must be a valid HTTPS link or an existing /products/ image path.';
  const upload=form.get('image_file'+suffix),camera=form.get('camera_file'+suffix);
  if(upload instanceof File&&upload.size&&camera instanceof File&&camera.size)errors.image_file='Choose either a file or a camera photo for each slot, not both.';
  const file=camera instanceof File&&camera.size?camera:upload instanceof File&&upload.size?upload:null;
  const limit=(galleryForm?1:2)*1024*1024;
  if(file&&(file.size>limit||!['image/webp','image/jpeg','image/png'].includes(file.type)))errors.image_file=`Choose a JPEG, PNG or WebP image no larger than ${galleryForm?1:2} MB.`;
  return {url,file,existingIndex};
 }).filter(photo=>photo.url||photo.file||photo.existingIndex!==null);
 if(!galleryForm&&values.image_url&&!validImageUrl(values.image_url))errors.image_url='Image URL must be a valid HTTPS link or an existing /products/ image path.';
 const file=photos[0]?.file||null;
 return {values,numbers,errors,file,photos,galleryForm,indexForm};
}
