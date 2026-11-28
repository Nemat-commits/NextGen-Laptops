import assert from 'node:assert/strict';
import {inventory} from '../src/lib/inventory';
import {businessStructuredData,productDescription,productPath,siteUrl} from '../src/lib/seo';

const product={...inventory[0],title:'Dell Test',description:'',cpu:'Core i5',ram_gb:8,storage_gb:256};
assert.match(productDescription(product),/Dell Test.*Core i5.*8 GB RAM.*256 GB storage/);
assert.equal(productDescription({...product,description:'  Genuine   description\nwith details  '}),'Genuine description with details');
assert.ok(productDescription({...product,description:'x'.repeat(200)}).length<=160);
assert.equal(productPath('laptop one'),'/laptops/laptop%20one');
const graph=businessStructuredData()['@graph'];
assert.equal(graph[0].url,siteUrl);assert.equal(graph[1].address?.addressLocality,'Abbottabad');
assert.equal(graph[1].address?.addressCountry,'PK');
console.log('PASS SEO descriptions, canonical paths and organization data');
