// Isolated browser checks against the in-memory mock only.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base='http://127.0.0.1:3002';
(async()=>{
 const browser=await chromium.launch(process.env.TEST_CHROMIUM_PATH?{headless:true,executablePath:process.env.TEST_CHROMIUM_PATH,args:['--no-sandbox']}:{headless:true});
 try{
  const admin=await browser.newPage();await admin.goto(base+'/admin/login');await admin.locator('[name=email]').fill('admin@example.test');await admin.locator('[name=password]').fill('local-test-password');await admin.getByRole('button',{name:'Sign in'}).click();await admin.waitForURL('**/admin');
  await admin.goto(base+'/admin/products/new');await admin.locator('[name=title]').fill('Browser Collection Dell');await admin.locator('[name=slug]').fill('browser-collection-dell');await admin.locator('[name=category_id]').selectOption({label:'Laptops'});await admin.locator('[name=brand]').fill('Dell');await admin.locator('[name=cpu]').fill('Core i5 11th Gen');await admin.locator('[name=ram_gb]').fill('8');await admin.locator('[name=storage_gb]').fill('256');await admin.locator('[name=price_pkr]').fill('50000');await admin.locator('[name=quantity]').fill('1');await admin.locator('[name=is_published]').check();await admin.getByRole('button',{name:'Save product'}).click();await admin.waitForURL('**/admin/products');
  const page=await browser.newPage();for(const width of [320,1280]){
   await page.setViewportSize({width,height:800});await page.goto(base+'/');assert.match(await page.locator('.local-store-intro').innerText(),/deliver across Pakistan/);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'homepage fits screen');
   await page.goto(base+'/shop');await page.locator('.collection-links').getByRole('link',{name:/Dell laptops/}).click();await page.waitForURL('**/collections/dell-laptops');assert.equal(await page.locator('h1').innerText(),'Dell laptops in Pakistan');assert.match(await page.locator('.collection-intro').innerText(),/deliver across Pakistan/);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'collection fits screen');const card=page.locator('.collection-grid .card').filter({hasText:'Browser Collection Dell'});assert.equal(await card.count(),1);await card.click();await page.waitForURL('**/laptops/browser-collection-dell');assert.match(await page.locator('title').innerText(),/price in Pakistan/);assert.match(await page.locator('.product-local-note').innerText(),/deliver across Pakistan/);
   await page.goto(base+'/collections/11th-generation-laptops');assert.equal(await page.locator('.collection-grid .card').filter({hasText:'Browser Collection Dell'}).count(),1);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'generation collection fits screen');
  }
  console.log('PASS collection navigation, product links and delivery details on mobile and desktop');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
