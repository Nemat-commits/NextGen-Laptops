import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
import {validateProduct} from '../src/lib/product-validation';
(async()=>{
 const db=new PGlite();try{
  await db.exec("create table public.products(id text primary key,image_url text); insert into products values ('existing','/products/dell-5300.webp'),('empty',null);");
  await db.exec(await readFile('supabase/migrations/0005_product_photo_gallery.sql','utf8'));
  const rows=await db.query<{id:string,image_url:string|null,gallery_urls:string[]}>('select * from products order by id');
  assert.equal(rows.rows[1].image_url,'/products/dell-5300.webp');assert.deepEqual(rows.rows[1].gallery_urls,[]);assert.deepEqual(rows.rows[0].gallery_urls,[]);
  await db.query("update products set gallery_urls=array['b','c'] where id='existing'");
  await assert.rejects(()=>db.query("update products set gallery_urls=array['b','c','d'] where id='existing'"),/products_gallery_limit/);
  await assert.rejects(()=>db.query("update products set gallery_urls=array['b'] where id='empty'"),/products_gallery_limit/);
 }finally{await db.close()}
 const f=new FormData();for(const [key,value] of Object.entries({title:'Gallery',slug:'gallery',category_id:'c',quantity:'0',stock_status:'automatic',photo_order:'2,0,1',image_url:'/products/dell-5300.webp',image_url_1:'https://example.com/third.jpg',image_url_2:'https://example.com/first.jpg'}))f.set(key,value);
 let result=validateProduct(f);assert.deepEqual(result.errors,{});assert.deepEqual(result.photos.map(p=>p.url),['https://example.com/first.jpg','/products/dell-5300.webp','https://example.com/third.jpg']);
 f.set('photo_order','0,0,1');assert.ok(validateProduct(f).errors.image_file);f.set('photo_order','0,1,2');f.set('image_url_1','http://unsafe.example/a');assert.ok(validateProduct(f).errors.image_file);f.set('image_url_1','');
 f.set('image_file_2',new File([new Uint8Array(1024*1024+1)],'large.jpg',{type:'image/jpeg'}));assert.ok(validateProduct(f).errors.image_file);
 const indexed=new FormData();for(const [key,value] of Object.entries({title:'Gallery',slug:'gallery',category_id:'c',quantity:'0',stock_status:'automatic',photo_mode:'existing_index',photo_order:'2,0,1',photo_existing_0:'0',photo_existing_1:'1',photo_existing_2:'2'}))indexed.set(key,value);
 let parsed=validateProduct(indexed);assert.deepEqual(parsed.errors,{});assert.deepEqual(parsed.photos.map(p=>p.existingIndex),[2,0,1]);indexed.set('photo_existing_2','0');assert.ok(validateProduct(indexed).errors.image_file);indexed.set('photo_existing_2','9');assert.ok(validateProduct(indexed).errors.image_file);
 console.log('Gallery migration and ordered photo validation checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
