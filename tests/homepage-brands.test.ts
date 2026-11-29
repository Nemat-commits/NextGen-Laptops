import assert from 'node:assert/strict';
import {availableBrands,brandHref,brandLogo} from '../src/lib/brands';
import {existsSync} from 'node:fs';
import {inventory} from '../src/lib/inventory';
import {emptyFilters,matchesFilters,filterOptions} from '../src/lib/filters';
const [one,two,three]=inventory;
const products=[{...one,brand:'  ACME   Tech ',is_published:true},{...two,brand:'acme tech',is_published:true},{...three,brand:'Hidden',is_published:false}];
assert.deepEqual(availableBrands(products),['ACME Tech']);
assert.equal(new URL(brandHref('A & B'),'https://example.com').searchParams.get('brand'),'A & B');
for(const brand of ['Acer','Apple','Asus','Dell','HP','Huawei','Lenovo','LG','Microsoft','MSI','Razer','Samsung','Toshiba']){for(const variant of ['mono','color'] as const){const logo=brandLogo(brand,variant);assert.ok(logo,`${brand} has a ${variant} logo`);assert.ok(existsSync(`public${logo}`),`${brand} ${variant} logo exists`)}}
assert.equal(brandLogo('  dELl  '),'/brand-logos/dell.svg');
for(const unknown of ['A & B','New brand','constructor','__proto__'])assert.equal(brandLogo(unknown),null);
assert.deepEqual(filterOptions(products,[]).brand,['ACME Tech']);
const f={...emptyFilters(),brand:['ACME Tech']};assert.ok(matchesFilters(products[0],f));assert.ok(matchesFilters(products[1],f));
console.log('Homepage brands and matching checks passed');
