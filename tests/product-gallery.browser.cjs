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
  const a='/products/dell-5300.webp',b='/products/dell-5310.webp',c='/products/dell-5320.webp';
  const auth=await (await page.request.post('http://127.0.0.1:4001/auth/v1/token?grant_type=password',{data:{email:'admin@example.test',password:'local-test-password'}})).json();
  const seeded=await (await page.request.post('http://127.0.0.1:4001/rest/v1/products',{headers:{authorization:`Bearer ${auth.access_token}`},data:{title:'Gallery Test Product',slug:'gallery-test-product',category_id:'laptops',brand:'',cpu:'',ram_gb:null,storage_gb:null,quantity:0,price_pkr:null,discount_price_pkr:null,stock_status:'unconfirmed',is_published:true,is_featured:false,description:'',condition:null,image_url:a,gallery_urls:[b,c],image_source:'https://example.com/model'}})).json();
  await page.goto(base+'/admin/products/'+seeded[0].id);assert.equal(await page.locator('[name=image_url], [name=image_url_1], [name=image_url_2], [name=image_source]').count(),0);
  await page.getByRole('button',{name:'Move photo 3 left'}).click();assert.equal(await page.locator('[name=photo_order]').inputValue(),'0,2,1');
  await page.getByRole('button',{name:'Move photo 2 left'}).click();assert.equal(await page.locator('[name=photo_order]').inputValue(),'2,0,1');
  await page.getByRole('button',{name:'Save product'}).click();await page.waitForURL('**/admin/products');
  let rows=await (await page.request.get('http://127.0.0.1:4001/rest/v1/products')).json();let item=rows.find(p=>p.slug==='gallery-test-product');assert.equal(item.image_url,c);assert.deepEqual(item.gallery_urls,[a,b]);assert.equal(item.image_source,'https://example.com/model');
  await page.goto(base+'/laptops/gallery-test-product');assert.ok((await page.locator('.detail-image img').getAttribute('src')).includes(c));await page.getByRole('button',{name:'View photo 2 of 3'}).click();assert.ok((await page.locator('.detail-image img').getAttribute('src')).includes(a));assert.equal(await page.getByRole('button',{name:'View photo 2 of 3'}).getAttribute('aria-pressed'),'true');
  assert.equal(await page.getByRole('button',{name:'Previous photo'}).count(),1);await page.getByRole('button',{name:'Next photo'}).focus();await page.keyboard.press('Enter');assert.ok((await page.locator('.detail-image img').getAttribute('src')).includes(b));await page.getByRole('button',{name:'Next photo'}).click();assert.ok((await page.locator('.detail-image img').getAttribute('src')).includes(c));await page.getByRole('button',{name:'Previous photo'}).click();assert.ok((await page.locator('.detail-image img').getAttribute('src')).includes(b));
  const swipe=async(dx,dy)=>page.locator('.detail-image').evaluate((el,{dx,dy})=>{const point=(x,y)=>new Touch({identifier:1,target:el,clientX:x,clientY:y});el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[point(200,150)]}));el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,changedTouches:[point(200+dx,150+dy)]}));},{dx,dy});
  await swipe(-100,5);assert.ok((await page.locator('.detail-image img').getAttribute('src')).includes(c));await swipe(100,5);assert.ok((await page.locator('.detail-image img').getAttribute('src')).includes(b));await swipe(-20,100);assert.ok((await page.locator('.detail-image img').getAttribute('src')).includes(b));
  const centered=await page.locator('.gallery-thumbnails').evaluate(el=>{const r=el.getBoundingClientRect(),first=el.firstElementChild.getBoundingClientRect(),last=el.lastElementChild.getBoundingClientRect();return Math.abs((first.left+last.right)/2-(r.left+r.right)/2)});assert.ok(centered<1,'thumbnails centered on mobile');
  const enquire=page.getByRole('link',{name:'Enquire on WhatsApp'});assert.match(await enquire.getAttribute('href'),/^https:\/\/wa\.me\//);assert.equal(await enquire.locator('svg').count(),2);
  await page.setViewportSize({width:1280,height:800});const desktopCentered=await page.locator('.gallery-thumbnails').evaluate(el=>{const r=el.getBoundingClientRect(),first=el.firstElementChild.getBoundingClientRect(),last=el.lastElementChild.getBoundingClientRect();return Math.abs((first.left+last.right)/2-(r.left+r.right)/2)});assert.ok(desktopCentered<1,'thumbnails centered on desktop');
  console.log('PASS gallery arrows, wrapping, simulated touch swipes, centered thumbnails and WhatsApp link');
  await page.goto(base+'/shop');const card=page.locator('.card').filter({hasText:'Gallery Test Product'});assert.ok((await card.locator('img').getAttribute('src')).includes(c));
  await page.goto(base+'/admin/products/'+item.id);await page.setViewportSize({width:1280,height:800});
  await page.locator('.photo-drag').nth(2).dragTo(page.locator('.photo-slot-heading').nth(0));assert.equal(await page.locator('[name=photo_order]').inputValue(),'2,0,1');
  await page.locator('.photo-slot').nth(1).getByRole('button',{name:'Remove photo'}).click();await page.getByRole('button',{name:'Save product'}).click();await page.waitForURL('**/admin/products');
  rows=await (await page.request.get('http://127.0.0.1:4001/rest/v1/products')).json();item=rows.find(p=>p.slug==='gallery-test-product');assert.equal(item.image_url,b);assert.deepEqual(item.gallery_urls,[a]);
  await page.goto(base+'/admin/products/'+item.id);await page.locator('.photo-slot').nth(1).getByRole('button',{name:'Remove photo'}).click();await page.getByRole('button',{name:'Save product'}).click();await page.waitForURL('**/admin/products');await page.goto(base+'/laptops/gallery-test-product');assert.equal(await page.getByRole('button',{name:'Next photo'}).count(),0);assert.equal(await page.locator('.gallery-thumbnails').count(),0);
  console.log('PASS single-photo products show no redundant gallery controls');
  console.log('PASS mobile move controls, drag reorder, cover-only cards, gallery selection and removal');
  await page.goto(base+'/admin/products/new');await page.locator('[name=title]').fill('Triple Upload Test');await page.locator('[name=slug]').fill('triple-upload-test');
  const file=await readFile('public/products/dell-5300.webp');for(const suffix of ['','_1','_2'])await page.locator(`[name=image_file${suffix}]`).setInputFiles({name:`test${suffix}.webp`,mimeType:'image/webp',buffer:file});
  await page.waitForFunction(()=>document.querySelectorAll('.photo-help').length===3&&[...document.querySelectorAll('.photo-help')].every(e=>e.textContent.includes('Image ready'))&&!document.querySelector('.product-form .primary-button').disabled);
  await page.getByRole('button',{name:'Move photo 3 left'}).click();await page.getByRole('button',{name:'Save product'}).click();await page.waitForURL('**/admin/products');
  rows=await (await page.request.get('http://127.0.0.1:4001/rest/v1/products')).json();item=rows.find(p=>p.slug==='triple-upload-test');assert.ok(item.image_url.includes('/product-images/'));assert.equal(item.gallery_urls.length,2);assert.equal(new Set([item.image_url,...item.gallery_urls]).size,3);
  console.log('PASS three concurrent file preparations and ordered uploads to mock storage');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
