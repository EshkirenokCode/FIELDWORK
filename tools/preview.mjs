/* Local QA adapter only. NOT a Shopify replacement or deployable storefront. */
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {Liquid} from 'liquidjs';
const root=path.resolve(import.meta.dirname,'..'),theme=path.join(root,'theme');
const read=async p=>fs.readFile(path.join(root,p),'utf8');
const raw=JSON.parse(await read('data/catalog.json'));
const pages=JSON.parse(await read('data/pages.json'));
const sessions=new Map();
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const engine=new Liquid({root:[path.join(theme,'snippets')],extname:'.liquid',strictFilters:false,strictVariables:false});
engine.registerFilter('asset_url',v=>'/assets/'+v);
engine.registerFilter('stylesheet_tag',v=>`<link rel="stylesheet" href="${v}">`);
engine.registerFilter('money',v=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(v||0)/100));
engine.registerFilter('structured_data',p=>JSON.stringify({'@context':'https://schema.org','@type':'Product',name:p.title,description:p.metafields.custom.short_description.value}));
engine.registerFilter('json',v=>JSON.stringify(v??null));
engine.registerFilter('image_url',v=>typeof v==='string'?v:v?.src||'');
engine.registerFilter('image_tag',(src,...args)=>{
 const opts=Object.fromEntries(args.filter(x=>Array.isArray(x)));let attrs='';
 for(const k of ['alt','loading','fetchpriority','class'])if(opts[k])attrs+=` ${k}="${escape(opts[k])}"`;
 return `<img src="${escape(src)}" width="${opts.width||1200}" height="${opts.height||1200}"${attrs}>`;
});
engine.registerFilter('placeholder_svg_tag',()=>'<svg viewBox="0 0 100 100" class="placeholder" role="img" aria-label="Select a product"><rect width="100" height="100" fill="#eef0e9"/></svg>');
function image(src,title){return {src:'/assets/'+src,alt:title,width:1200,height:1200};}
const products=raw.map(p=>{
 const q=structuredClone(p);q.metafields={custom:Object.fromEntries(Object.entries(p.metafields).map(([k,v])=>[k,{value:v}]))};
 q.variants=q.variants.map(v=>({...v,featured_image:image(v.image,`${q.title} in ${v.option1} — ${v.image.endsWith('.svg')?'technical illustration':'generated product study'}`)}));
 q.images=q.variants.filter((v,i,a)=>a.findIndex(t=>t.image===v.image)===i).map(v=>v.featured_image);q.featured_image=q.images[0];q.selected_or_first_available_variant=q.variants.find(v=>v.available)||q.variants[0];return q;
});
function cartObject(lines){let total=0,count=0;const items=lines.map((l,index)=>{const p=products.find(p=>p.variants.some(v=>v.id===l.id));const v=p.variants.find(v=>v.id===l.id);total+=v.price*l.quantity;count+=l.quantity;return {...l,variant:v,product:p,product_id:p.id,image:v.featured_image,url:p.url+'?variant='+v.id,final_line_price:v.price*l.quantity,url_to_remove:'/cart/change?id='+encodeURIComponent(l.key)+'&quantity=0'};});return {items,item_count:count,total_price:total,currency:{iso_code:'USD'}};}
function resolveSettings(settings,schema){const merged={};for(const s of schema.settings||[])if(s.default!==undefined)merged[s.id]=s.default;Object.assign(merged,settings);for(const s of schema.settings||[]){if(s.type==='product')merged[s.id]=products.find(p=>p.handle===merged[s.id]);if(s.type==='product_list')merged[s.id]=(merged[s.id]||[]).map(h=>products.find(p=>p.handle===h)).filter(Boolean);}return merged;}
async function section(name,id,config,ctx){let source=await fs.readFile(path.join(theme,'sections',name+'.liquid'),'utf8');const schema=JSON.parse(source.match(/{% schema %}([\s\S]*?){% endschema %}/)?.[1]||'{}');source=source.replace(/{% schema %}[\s\S]*?{% endschema %}/g,'').replace(/{% paginate ([^%]+) %}/g,'').replace(/{% endpaginate %}/g,'').replace(/{% form 'product', product, id: form_id %}/g,'<form method="post" action="/cart/add" id="{{ form_id }}"><input type="hidden" name="form_type" value="product">').replace(/{% endform %}/g,'</form>');
 const blocks=(config.block_order||Object.keys(config.blocks||{})).map(id=>{const b=config.blocks[id];return {...b,id,settings:resolveSettings(b.settings,schema.blocks?.find(s=>s.type===b.type)||{}),shopify_attributes:''};});
 const context={...ctx,cart:{...ctx.cart,items:ctx.cart.items.map(i=>({...i,properties:Object.entries(i.properties)}))},section:{id,settings:resolveSettings(config.settings||{},schema),blocks}};return `<div id="shopify-section-${id}" class="shopify-section">${await engine.parseAndRender(source,context)}</div>`;}
async function renderTemplate(type,ctx){const template=JSON.parse(await fs.readFile(path.join(theme,'templates',type+'.json'),'utf8'));let html='';for(const id of template.order)html+=await section(template.sections[id].type,id,template.sections[id],ctx);return html;}
function filterCollection(url){
 const list=products.filter(p=>{
 const vals=url.searchParams.getAll('filter.p.product_type');const colors=url.searchParams.getAll('filter.v.option.color');const available=url.searchParams.getAll('filter.v.availability');
 return (!vals.length||vals.includes(p.type))&&(!colors.length||p.variants.some(v=>colors.includes(v.option1)))&&(!available.length||p.available===available.includes('1'))&&(!url.searchParams.get('filter.v.price.gte')||p.price>=Number(url.searchParams.get('filter.v.price.gte'))*100)&&(!url.searchParams.get('filter.v.price.lte')||p.price<=Number(url.searchParams.get('filter.v.price.lte'))*100);
 });
 const sort=url.searchParams.get('sort_by')||'manual';if(sort==='price-ascending')list.sort((a,b)=>a.price-b.price);if(sort==='price-descending')list.sort((a,b)=>b.price-a.price);if(sort==='title-ascending')list.sort((a,b)=>a.title.localeCompare(b.title));
 const value=(label,val,key,count=products.length)=>({label,value:val,param_name:key,count,active:url.searchParams.getAll(key).includes(val)});
 return {title:'The collection',url:'/collections/all',products:list,products_count:list.length,sort_by:sort,sort_options:[{name:'Featured',value:'manual'},{name:'Price: low to high',value:'price-ascending'},{name:'Price: high to low',value:'price-descending'},{name:'Name: A–Z',value:'title-ascending'}],filters:[{label:'Type',type:'list',values:[...new Set(products.map(p=>p.type))].map(t=>value(t,t,'filter.p.product_type',products.filter(p=>p.type===t).length))},{label:'Color',type:'list',values:['Olive','Graphite'].map(c=>value(c,c,'filter.v.option.color'))},{label:'Availability',type:'list',values:[value('In stock','1','filter.v.availability'),value('Sold out','0','filter.v.availability',0)]},{label:'Price',type:'price_range',min_value:{param_name:'filter.v.price.gte',value:url.searchParams.get('filter.v.price.gte')?Number(url.searchParams.get('filter.v.price.gte'))*100:null},max_value:{param_name:'filter.v.price.lte',value:url.searchParams.get('filter.v.price.lte')?Number(url.searchParams.get('filter.v.price.lte'))*100:null},range_max:18800}]};
}
let demoHeading=null;
export const handler=async(req,res)=>{try{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname.startsWith('/assets/')){const filename=path.basename(url.pathname);const ext=path.extname(filename);const types={'.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png'};res.writeHead(200,{'Content-Type':types[ext]||'application/octet-stream','Cache-Control':'no-cache'});res.end(await fs.readFile(path.join(theme,'assets',filename)));return;}
 const sid=req.headers.cookie?.match(/fw_session=([^;]+)/)?.[1]||crypto.randomUUID();if(!sessions.has(sid))sessions.set(sid,[]);let lines=sessions.get(sid);res.setHeader('Set-Cookie',`fw_session=${sid}; HttpOnly; SameSite=Lax; Path=/`);
 const ctx={routes:{root_url:'/',all_products_collection_url:'/collections/all',cart_url:'/cart'},request:{locale:{iso_code:'en'}},shop:{name:'FIELDWORK'},cart:cartObject(lines),page_title:'FIELDWORK',canonical_url:'http://localhost:4173'+url.pathname,content_for_header:'',collection:filterCollection(url),product:null};
 const json=(data,code=200)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
 const cartSections=async()=>{ctx.cart=cartObject(lines);return {'cart-drawer':await section('cart-drawer','cart-drawer',{settings:{products:['tech-organizer','utility-pouch']}},ctx),'main-cart':await section('main-cart','main-cart',{settings:{products:['tech-organizer','utility-pouch']}},ctx)};};
 if(url.searchParams.has('sections')){json(await cartSections());return;}
 if(url.pathname==='/cart.js'){json(cartObject(lines));return;}
 if(req.method==='POST'){
 let body='';for await(const chunk of req)body+=chunk;const data=req.headers['content-type']?.includes('application/json')?JSON.parse(body):Object.fromEntries(new URLSearchParams(body));
 if(url.pathname==='/__preview/section'){demoHeading=String(data.heading||'One bag. A full day.');json({ok:true});return;}
 if(url.pathname==='/cart/add.js'||url.pathname==='/cart/add'){
  const entries=data.items||[{id:Number(data.id),quantity:Number(data.quantity||1),properties:data['properties[Initials]']?{Initials:data['properties[Initials]']}:{} }];
  for(const item of entries){const p=products.find(p=>p.variants.some(v=>v.id===Number(item.id)));const v=p?.variants.find(v=>v.id===Number(item.id));if(!v||!v.available){json({description:'This variant is sold out.'},422);return;}const q=Number(item.quantity);if(!Number.isInteger(q)||q<1||q>99){json({description:'Choose a quantity from 1 to 99.'},422);return;}const properties=item.properties||{};if(properties.Initials&&!/^[A-Z]{1,3}$/.test(properties.Initials)){json({description:'Use up to three letters A–Z.'},422);return;}
   const key=v.id+':'+crypto.createHash('sha256').update(JSON.stringify(properties)).digest('hex').slice(0,10);const existing=lines.find(l=>l.key===key);if((existing?.quantity||0)+q>v.inventory_quantity){json({description:'There is not enough stock for that quantity.'},422);return;}if(existing)existing.quantity+=q;else lines.push({id:v.id,key,quantity:q,properties});
  }json({items:cartObject(lines).items});return;
 }
 if(url.pathname==='/cart/change.js'){const index=lines.findIndex(l=>l.key===data.id);if(index<0){json({description:'This line is no longer in your bag.'},422);return;}const quantity=Number(data.quantity);const p=products.find(p=>p.variants.some(v=>v.id===lines[index].id));const v=p.variants.find(v=>v.id===lines[index].id);if(!Number.isInteger(quantity)||quantity<0||quantity>v.inventory_quantity){json({description:'That quantity is unavailable.'},422);return;}if(quantity===0)lines.splice(index,1);else lines[index].quantity=quantity;json(cartObject(lines));return;}
 if(url.pathname==='/cart'){res.writeHead(303,{Location:data.checkout!==undefined?'/pages/demo-checkout':'/cart'});res.end();return;}
 }
 if(url.pathname==='/__preview/editor') {res.setHeader('Content-Type','text/html');res.end('<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Local section settings simulator</title><style>body{font:18px Arial;padding:40px;max-width:700px}input,button{font:inherit;padding:14px;display:block;margin:20px 0;width:90%}</style><h1>Local section settings simulator</h1><p>This is NOT Shopify Theme Editor. It demonstrates a section setting in the local fixture only.</p><form><label for="heading">Homepage heading</label><input id="heading" name="heading" value="One bag. A full day."><button>Apply local setting</button></form><a href="/">View homepage</a><script>document.querySelector("form").onsubmit=async e=>{e.preventDefault();await fetch("/__preview/section",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({heading:document.querySelector("input").value})});location.href="/"}</script></html>');return;}
 let type='index';
 if(url.pathname.startsWith('/products/')){type='product';ctx.product=products.find(p=>p.handle===url.pathname.split('/')[2]);if(!ctx.product){type='404';}else{ctx.product={...ctx.product,selected_or_first_available_variant:ctx.product.variants.find(v=>String(v.id)===url.searchParams.get('variant'))||ctx.product.selected_or_first_available_variant};ctx.page_title=ctx.product.title;}}
 else if(url.pathname.startsWith('/collections/')){type='collection';ctx.page_title='The collection';}
 else if(url.pathname==='/cart'){type='cart';ctx.page_title='Your bag';}
 else if(url.pathname.startsWith('/pages/')){type='page';ctx.page=pages[url.pathname.split('/')[2]];if(!ctx.page){ctx.page={title:'Checkout is unavailable in local preview',content:'<p>This local simulator cannot test Shopify checkout. No orders or payments are accepted.</p>'};}ctx.page_title=ctx.page.title;}
 else if(url.pathname!=='/'){type='404';res.statusCode=404;}
 let content=await renderTemplate(type,ctx);if(type==='index'&&demoHeading)content=content.replace('One bag. A full day.',escape(demoHeading));
 const header=await section('header','header',{settings:{}},ctx),footer=await section('footer','footer',{settings:{}},ctx),cart=await section('cart-drawer','cart-drawer',{settings:{products:['tech-organizer','utility-pouch']}},ctx);
 let layout=await fs.readFile(path.join(theme,'layout/theme.liquid'),'utf8');layout=layout.replace(/{% sections 'header-group' %}/,header).replace(/{% sections 'footer-group' %}/,footer).replace(/{% section 'cart-drawer' %}/,cart);
 const html=await engine.parseAndRender(layout,{...ctx,content_for_layout:content});res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);
 }catch(e){console.error(e);res.writeHead(500,{'Content-Type':'text/plain'});res.end(e.stack);}};
if (!process.env.FW_RENDER_ONLY) http.createServer(handler).listen(4173,'127.0.0.1',()=>console.log('FIELDWORK local Liquid QA fixture: http://127.0.0.1:4173 — NOT Shopify'));
export async function dispatch(url, {method='GET',body,headers={}}={}) {
const {Readable}=await import('node:stream');const req=Readable.from(body?[JSON.stringify(body)]:[]);Object.assign(req,{url,method,headers:{'content-type':'application/json',...headers}});let output='';const outHeaders={};let code=200;await handler(req,{setHeader:(k,v)=>outHeaders[k]=v,writeHead:(c,h)=>{code=c;Object.assign(outHeaders,h)},end:d=>output=d?.toString()||'',get statusCode(){return code},set statusCode(v){code=v}});return {status:code,headers:outHeaders,body:output};
}
