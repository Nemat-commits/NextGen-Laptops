// Read-only production SEO checks. No credentials, writes or external navigation.
const https=require('node:https');
const assert=require('node:assert/strict');
const base='https://www.nextgenlaptopsatd.com';
function get(path){return new Promise((resolve,reject)=>{
 const req=https.get(base+path,{headers:{'User-Agent':'Googlebot/2.1 (+http://www.google.com/bot.html)'},timeout:20000},res=>{let text='';res.setEncoding('utf8');res.on('data',chunk=>{text+=chunk;if(text.length>5_000_000)req.destroy(new Error('Response too large'))});res.on('end',()=>resolve({status:res.statusCode,text}));});
 req.on('error',reject);req.on('timeout',()=>req.destroy(new Error('Request timed out')));
})}
(async()=>{
 const home=await get('/');assert.equal(home.status,200);assert.match(home.text,/<title>NextGen Laptops Abbottabad/);assert.match(home.text,/rel="canonical" href="https:\/\/www\.nextgenlaptopsatd\.com\/?"/);assert.match(home.text,/application\/ld\+json/);assert.match(home.text,/"@type":"Organization"/);
 const robots=await get('/robots.txt');assert.equal(robots.status,200);assert.match(robots.text,/Sitemap: https:\/\/www\.nextgenlaptopsatd\.com\/sitemap\.xml/);
 const map=await get('/sitemap.xml');assert.equal(map.status,200);assert.match(map.text,/<urlset\b/);const links=[...map.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);const products=links.filter(x=>x.startsWith(base+'/laptops/'));assert.ok(links.includes(base+'/shop'));assert.ok(links.includes(base+'/about'));assert.ok(products.length>0);assert.ok(links.every(x=>x.startsWith(base+'/')));assert.ok(!links.some(x=>x.includes('/admin')));
 const shop=await get('/shop');assert.equal(shop.status,200);const directory=shop.text.split('<section class="catalog-directory')[1]?.split('</section>')[0];assert.ok(directory,'published product directory is present in server HTML');for(const url of products)assert.ok(directory.includes(`href="${new URL(url).pathname}"`),`directory link ${url}`);
 for(const url of products.slice(0,3)){const item=await get(new URL(url).pathname);assert.equal(item.status,200,`product ${url}`);assert.ok(item.text.includes(`rel="canonical" href="${url}"`),`canonical ${url}`);assert.match(item.text,/name="description" content="[^"]+/);const scripts=[...item.text.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));const product=scripts.find(s=>s['@type']==='Product');assert.ok(product,`product structured data ${url}`);assert.equal(product.url,url);assert.match(product.description,/Abbottabad, Pakistan/);assert.match(item.text,/class="product-local-note"/);assert.match(item.text,/<title>[^<]*Abbottabad/);const crumbs=scripts.find(s=>s['@type']==='BreadcrumbList');assert.ok(crumbs,`breadcrumb structured data ${url}`);assert.equal(crumbs.itemListElement[2].item,url);if(product.offers)assert.equal(product.offers.priceCurrency,'PKR')}
 assert.match(home.text,/NextGen Laptops in Abbottabad/);
 const admin=await get('/admin/login');assert.equal(admin.status,200);assert.match(admin.text,/name="robots" content="noindex, nofollow"/);
 console.log(`::notice title=Live SEO checks passed::Homepage metadata and organization data, robots, sitemap with ${products.length} product URLs, all product directory links, 3 sample product metadata and breadcrumbs, and admin noindex passed. No live data changed.`);
})().catch(e=>{console.error('::error title=Live SEO check failed::'+String(e.stack||e).replace(/\r?\n/g,' '));process.exitCode=1});
