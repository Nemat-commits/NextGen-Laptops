// Runs solely against the local in-memory mock, never production.
const assert=require('node:assert/strict');
const {readFile}=require('node:fs/promises');
const {chromium}=require('playwright');
(async()=>{
 const base='http://127.0.0.1:3002';
 const browser=await chromium.launch(process.env.TEST_CHROMIUM_PATH?{headless:true,executablePath:process.env.TEST_CHROMIUM_PATH,args:['--no-sandbox']}:{headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:800}});
  await page.goto(base+'/admin/login');await page.locator('[name=email]').fill('admin@example.test');await page.locator('[name=password]').fill('local-test-password');await page.getByRole('button',{name:'Sign in'}).click();await page.waitForURL('**/admin');
  await page.goto(base+'/admin/products/new');await page.locator('[name=title]').fill('Gallery Test Product');await page.locator('[name=slug]').fill('gallery-test-product');await page.locator('[name=is_published]').check();
  const a='/products/dell-5300.webp',b='/products/dell-5310.webp',c='/products/dell-5320.webp';
  await page.locator('[name=image_url]').fill(a);await page.locator('[name=image_url_1]').fill(b);await page.locator('[name=image_url_2]').fill(c);
  await page.getByRole('button',{name:'Move photo 3 left'}).click();assert.equal(await page.locator('[name=photo_order]').inputValue(),'0,2,1');
  await page.getByRole('button',{name:'Move photo 2 left'}).click();assert.equal(await page.locator('[name=photo_order]').inputValue(),'2,0,1');
  await page.getByRole('button',{name:'Save product'}).click();await page.waitForURL('**/admin/products');
  let rows=await (await page.request.get('http://127.0.0.1:4001/rest/v1/products')).json();let item=rows.find(p=>p.slug==='gallery-test-product');assert.equal(item.image_url,c);assert.deepEqual(item.gallery_urls,[a,b]);
  await page.goto(base+'/laptops/gallery-test-product');assert.ok((await page.locator('.detail-image img').getAttribute('src')).includes(c));await page.getByRole('button',{name:'View photo 2 of 3'}).click();assert.ok((await page.locator('.detail-image img').getAttribute('src')).includes(a));assert.equal(await page.getByRole('button',{name:'View photo 2 of 3'}).getAttribute('aria-pressed'),'true');
  await page.goto(base+'/shop');const card=page.locator('.card').filter({hasText:'Gallery Test Product'});assert.ok((await card.locator('img').getAttribute('src')).includes(c));
  await page.goto(base+'/admin/products/'+item.id);await page.setViewportSize({width:1280,height:800});
  await page.locator('.photo-drag').nth(2).dragTo(page.locator('.photo-slot-heading').nth(0));assert.equal(await page.locator('[name=photo_order]').inputValue(),'2,0,1');
  await page.locator('.photo-slot').nth(1).getByRole('button',{name:'Remove photo'}).click();await page.getByRole('button',{name:'Save product'}).click();await page.waitForURL('**/admin/products');
  rows=await (await page.request.get('http://127.0.0.1:4001/rest/v1/products')).json();item=rows.find(p=>p.slug==='gallery-test-product');assert.equal(item.image_url,b);assert.deepEqual(item.gallery_urls,[a]);
  console.log('PASS mobile move controls, drag reorder, cover-only cards, gallery selection and removal');
  await page.goto(base+'/admin/products/new');await page.locator('[name=title]').fill('Triple Upload Test');await page.locator('[name=slug]').fill('triple-upload-test');
  const file=await readFile('public/products/dell-5300.webp');for(const suffix of ['','_1','_2'])await page.locator(`[name=image_file${suffix}]`).setInputFiles({name:`test${suffix}.webp`,mimeType:'image/webp',buffer:file});
  await page.waitForFunction(()=>document.querySelectorAll('.photo-help').length===3&&[...document.querySelectorAll('.photo-help')].every(e=>e.textContent.includes('Image ready'))&&!document.querySelector('.product-form .primary-button').disabled);
  await page.getByRole('button',{name:'Move photo 3 left'}).click();await page.getByRole('button',{name:'Save product'}).click();await page.waitForURL('**/admin/products');
  rows=await (await page.request.get('http://127.0.0.1:4001/rest/v1/products')).json();item=rows.find(p=>p.slug==='triple-upload-test');assert.ok(item.image_url.includes('/product-images/'));assert.equal(item.gallery_urls.length,2);assert.equal(new Set([item.image_url,...item.gallery_urls]).size,3);
  console.log('PASS three concurrent file preparations and ordered uploads to mock storage');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
