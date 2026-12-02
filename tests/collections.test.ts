import assert from 'node:assert/strict';
import {inventory,defaultCategories} from '../src/lib/inventory';
import {collectionPath,laptopCollections} from '../src/lib/collections';
const base=inventory[0];
const products=[
 {...base,id:'one',brand:' Dell ',cpu:'Intel Core i5 11th Gen',is_published:true},
 {...base,id:'two',brand:'HP',cpu:'Intel Core i7 10th Gen',is_published:true},
 {...base,id:'eight',brand:'Dell',cpu:'Intel Core i5 8th Gen',is_published:true},
 {...base,id:'eight2',brand:'HP',cpu:'Intel Core i7 8th   Generation',is_published:true},
 {...base,id:'future',brand:'HP',cpu:'Intel Core i5 21st Gen',is_published:true},
 {...base,id:'unknown',brand:'HP',cpu:'Intel Core i5 8400',is_published:true},
 {...base,id:'draft',brand:'Lenovo',cpu:'Intel Core i5 12th Gen',is_published:false},
 {...base,id:'accessory',brand:'Dell',cpu:'Intel Core i5 11th Gen',category_id:'accessories',is_published:true},
];
const groups=laptopCollections(products,[...defaultCategories,{id:'accessories',name:'Accessories',slug:'accessories'}]);
assert.deepEqual(groups.map(c=>c.definition.slug),['dell-laptops','hp-laptops','8th-generation-laptops','10th-generation-laptops','11th-generation-laptops','21st-generation-laptops']);
assert.deepEqual(groups.find(c=>c.definition.slug==='dell-laptops')?.products.map(p=>p.id),['one','eight']);
assert.deepEqual(groups.find(c=>c.definition.slug==='11th-generation-laptops')?.products.map(p=>p.id),['one']);
assert.deepEqual(groups.find(c=>c.definition.slug==='8th-generation-laptops')?.products.map(p=>p.id),['eight','eight2']);
assert.deepEqual(groups.find(c=>c.definition.slug==='21st-generation-laptops')?.products.map(p=>p.id),['future']);
assert.equal(collectionPath('dell-laptops'),'/collections/dell-laptops');
assert.deepEqual(laptopCollections(products,[]),[]);
console.log('PASS collections contain only published matching laptops');
