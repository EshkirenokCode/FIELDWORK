import fs from 'node:fs/promises';import path from 'node:path';
process.env.FW_RENDER_ONLY='1';const {dispatch}=await import('./preview.mjs');
await fs.mkdir('preview',{recursive:true});
const routes={'index.html':'/','product.html':'/products/transit-pack','collection.html':'/collections/all','cart.html':'/cart','story.html':'/pages/our-story','shipping.html':'/pages/shipping-returns','care.html':'/pages/care','contact.html':'/pages/contact'};
for(const [file,url]of Object.entries(routes)){const r=await dispatch(url);if(r.status!==200)throw new Error(r.body);let html=r.body.replaceAll('"/assets/','"../theme/assets/').replace('class="demo-notice">','class="demo-notice">Static Liquid snapshot — cart needs the running preview or Shopify. ');for(const [f,u]of Object.entries(routes))html=html.replaceAll('href="'+u+'"','href="'+f+'"');await fs.writeFile(path.join('preview',file),html);}
console.log('Saved read-only Liquid snapshots (not Shopify, not an interactive cart).');
