/* Run after a preview is accessible. This was NOT executed in the restricted build environment. */
import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const base=process.env.FW_BASE_URL||'http://127.0.0.1:4173';
await fs.mkdir('reports/browser',{recursive:true});await fs.mkdir('portfolio',{recursive:true});
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:1440,height:1000},recordVideo:{dir:'portfolio/raw-video',size:{width:1440,height:1000}}});
const page=await context.newPage();const consoleErrors=[];page.on('pageerror',e=>consoleErrors.push(e.message));
const report={date:new Date().toISOString(),base,engine:browser.version(),scope:base.includes('127.0.0.1')?'Local Liquid fixture, NOT Shopify':'Shopify storefront — verify actual hostname',viewports:[],functional:[],consoleErrors};
async function go(route){await page.goto(base+route,{waitUntil:'networkidle'});if(await page.locator('input[name="password"]').count()){if(!process.env.FW_STOREFRONT_PASSWORD)throw new Error('Set FW_STOREFRONT_PASSWORD to the storefront visitor password, not an admin password.');await page.locator('input[name="password"]').fill(process.env.FW_STOREFRONT_PASSWORD);await page.locator('button[type="submit"]').first().click();await page.waitForLoadState('networkidle');await page.goto(base+route,{waitUntil:'networkidle'});}await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));});}
try {
 for(const width of [360,390,768,1024,1440]){
  await page.setViewportSize({width,height:1000});
  for(const route of ['/','/collections/all','/products/transit-pack','/cart','/pages/shipping-returns']){
   await go(route);const metrics=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,brokenImages:[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src)}));assert(metrics.document<=metrics.viewport,`Horizontal overflow at ${width} ${route}`);assert.equal(metrics.brokenImages.length,0,`Broken image at ${route}`);report.viewports.push({width,route,...metrics});
  }
 }
 await page.setViewportSize({width:1440,height:1000});await go('/');await page.screenshot({path:'portfolio/01-home-desktop.png',fullPage:true});
 await go('/collections/all');await page.screenshot({path:'portfolio/02-catalog-desktop.png',fullPage:true});
 await go('/products/transit-pack');await page.locator('[data-initials]').fill('IG');assert.equal(await page.locator('[data-initials-preview]').textContent(),'IG');await page.screenshot({path:'portfolio/03-product-personalization.png',fullPage:true});
 await page.locator('[data-add]').click();await page.locator('#CartDrawer').waitFor({state:'visible'});await page.screenshot({path:'portfolio/04-cart-drawer.png'});assert.match(await page.locator('#CartDrawer').innerText(),/Initials: IG/);await page.keyboard.press('Escape');assert.equal(await page.locator('#CartDrawer').isVisible(),false);report.functional.push('Add, personalization, drawer, Escape');
 await page.locator('[data-initials]').fill('AB');await page.locator('[data-add]').click();await page.locator('#CartDrawer').waitFor({state:'visible'});assert.equal(await page.locator('#CartDrawer .cart-item').count(),2);report.functional.push('Different initials stay on separate lines');await page.keyboard.press('Escape');
 await page.setViewportSize({width:390,height:844});await go('/products/transit-pack');await page.screenshot({path:'portfolio/05-product-mobile.png',fullPage:true});
 const fixed=await page.locator('[data-mobile-purchase]').boundingBox();assert(fixed&&fixed.y+fixed.height<=845);report.functional.push('Mobile purchase visible within viewport');
 await page.locator('[data-initials]').fill('123');await page.locator('[data-add]').click();assert.equal(await page.locator('[data-initials]').evaluate(e=>e.validity.valid),false);report.functional.push('Invalid initials blocked');
 await go('/products/daypack');const soldOut=await page.locator('[data-variant-select] option').evaluateAll(options=>options.find(o=>o.textContent.includes('Sold out'))?.value);assert(soldOut);await page.locator('[data-variant-select]').selectOption(soldOut);assert(await page.locator('[data-add]').isDisabled());assert(await page.locator('[data-sticky-add]').isDisabled());report.functional.push('Sold-out variant disables both purchase buttons');
 await go('/collections/all?filter.v.price.gte=999');assert.match(await page.locator('main').innerText(),/No bags match/);report.functional.push('Empty filter state');
 await go('/products/transit-pack');let calls=0;await page.route('**/cart/add.js',async route=>{calls++;await new Promise(r=>setTimeout(r,300));await route.fulfill({status:422,contentType:'application/json',body:JSON.stringify({description:'This variant is sold out.'})});});await page.locator('[data-add]').evaluate(b=>{b.click();b.click();});await page.waitForTimeout(500);assert.equal(calls,1);assert.match(await page.locator('[data-form-error]').innerText(),/sold out/);report.functional.push('422 error and repeat-click guard');await page.unroute('**/cart/add.js');
 await page.route('**/cart/add.js',r=>r.abort('failed'));await page.locator('[data-add]').click();await page.waitForTimeout(500);assert.match(await page.locator('[data-form-error]').innerText(),/Check your bag/);report.functional.push('Network error handled without blind retry');await page.unroute('**/cart/add.js');
 assert.equal(consoleErrors.length,0);report.status='passed';
} catch(error){report.status='failed';report.error=error.stack;process.exitCode=1;} finally {await fs.writeFile('reports/browser/results.json',JSON.stringify(report,null,2));await context.close();await browser.close();console.log(JSON.stringify({status:report.status,error:report.error}));}
