import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
process.env.FW_RENDER_ONLY='1';
const {dispatch}=await import('../tools/preview.mjs');
const products=JSON.parse(await fs.readFile(new URL('../data/catalog.json',import.meta.url),'utf8'));
const cookie='fw_session=test-isolation';
const req=(url,body,session=cookie)=>dispatch(url,{method:body?'POST':'GET',body,headers:{cookie:session}});
const json=r=>JSON.parse(r.body);
test('all templates render from actual Liquid, not duplicated page markup',async()=>{
 for(const route of ['/','/collections/all','/products/transit-pack','/products/daypack','/cart','/pages/our-story','/pages/shipping-returns','/pages/care','/pages/contact']){
  const r=await req(route);assert.equal(r.status,200,route+': '+r.body.slice(0,200));assert.match(r.body,/<main id="MainContent"/);assert.match(r.body,/fictional portfolio store/);assert.doesNotMatch(r.body,/{%|{{/);
 }
});
test('catalogue has eight real fixture products and selectable sold-out variants',()=>{assert.equal(products.length,8);assert(products.some(p=>p.variants.some(v=>!v.available)));assert.equal(products.reduce((n,p)=>n+p.variants.length,0),20);});
test('empty cart and empty filtered collection have recovery paths',async()=>{const cart=await req('/cart',null,'fw_session=empty');assert.match(cart.body,/Your bag is empty/);const collection=await req('/collections/all?filter.v.price.gte=999');assert.match(collection.body,/0 products/);assert.match(collection.body,/No bags match/);assert.match(collection.body,/Clear filters/);});
test('filters and sorting narrow results without losing matching products',async()=>{const r=await req('/collections/all?filter.p.product_type=Backpack&sort_by=price-ascending');assert.match(r.body,/2 products/);assert(r.body.indexOf('href="/products/daypack"')<r.body.indexOf('href="/products/transit-pack"'));});
test('product serializes availability and exposes editable fit data and initial property',async()=>{const r=await req('/products/transit-pack');assert.match(r.body,/properties\[Initials\]/);assert.match(r.body,/36 × 25 × 2 cm/);assert.match(r.body,/maxlength="3"/);assert.match(r.body,/pattern="\[A-Za-z\]\{0,3\}"/);});
test('selected sold-out variant renders disabled purchase buttons',async()=>{const r=await req('/products/daypack?variant=10011');assert.match(r.body,/data-add disabled/);assert.match(r.body,/data-sticky-add disabled/);assert.match(r.body,/Sold out/);});
test('two personalizations use different line keys, totals are integer cents',async()=>{
 let r=await req('/cart/add.js',{items:[{id:10000,quantity:1,properties:{Initials:'IG'}}]});assert.equal(r.status,200);
 r=await req('/cart/add.js',{items:[{id:10000,quantity:2,properties:{Initials:'AB'}}]});assert.equal(r.status,200);
 const cart=json(await req('/cart.js'));assert.equal(cart.items.length,2);assert.notEqual(cart.items[0].key,cart.items[1].key);assert.equal(cart.total_price,44400);assert.equal(cart.item_count,3);
 const html=await req('/cart');assert.match(html.body,/Initials: IG/);assert.match(html.body,/Initials: AB/);assert.match(html.body,/\$444.00/);
 r=await req('/cart/change.js',{id:cart.items[1].key,quantity:1});assert.equal(json(r).total_price,29600);
 r=await req('/cart/change.js',{id:cart.items[0].key,quantity:0});assert.equal(json(r).items.length,1);assert.equal(json(r).items[0].properties.Initials,'AB');
});
test('sold-out / excessive quantities / invalid initials are rejected by fixture',async()=>{for(const item of [{id:10011,quantity:1},{id:10000,quantity:99},{id:10000,quantity:1,properties:{Initials:'123'}}])assert.equal((await req('/cart/add.js',{items:[item]})).status,422);});
test('bundled section refresh contains independent forms and cart properties',async()=>{const r=json(await req('/?sections=cart-drawer,main-cart'));assert.match(r['cart-drawer'],/DrawerCartForm/);assert.match(r['main-cart'],/PageCartForm/);assert.match(r['main-cart'],/Initials: AB/);});
test('cart escapes user controlled line properties',async()=>{await req('/cart/add.js',{items:[{id:10000,quantity:1,properties:{Note:'<img src=x onerror=alert(1)>'}}]},'fw_session=xss');const r=await req('/cart',null,'fw_session=xss');assert.match(r.body,/&lt;img/);assert.doesNotMatch(r.body,/<img src=x/);});
