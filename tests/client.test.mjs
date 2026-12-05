/* Event-level tests of the shipped browser script. No layout or browser claims. */
import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import fs from 'node:fs/promises';
const code=await fs.readFile(new URL('../theme/assets/fieldwork.js',import.meta.url),'utf8');
function harness(addResponse=async()=>({ok:true,json:async()=>({})})) {
 const events=new Map(),nodes={};
 const node=(extra={})=>({textContent:'',value:'',disabled:false,dataset:{},listeners:{},addEventListener(type,fn){this.listeners[type]=fn;},querySelector(){return null;},querySelectorAll(){return [];},setAttribute(){},focus(){},...extra});
 const select=node({value:'10000'}),form=node({reportValidity:()=>true}),add=node(),sticky=node(),error=node(),initials=node({value:'ig',setCustomValidity(v){this.validityMessage=v;}}),preview=node(),mainImage=node({removeAttribute(){}}),zoomImage=node(),status=node();
 const variantJSON=node({textContent:JSON.stringify([{id:10000,title:'Olive / 22 L',price:14800,available:true},{id:10001,title:'Graphite / 22 L',price:14800,available:false}])});
 const dialog=node({open:false,showModal(){this.open=true;},close(){this.open=false;}}),close=node();dialog.querySelector=s=>s==='[data-close-dialog]'?close:s==='[data-cart-error]'?error:null;
 const fragment=node({dataset:{sectionId:'cart-drawer'},replaceChildren(){}});
 const map={'[data-variants]':variantJSON,'[data-variant-select]':select,'form':form,'[data-add]':add,'[data-sticky-add]':sticky,'[data-initials]':initials,'[data-initials-preview]':preview,'.main-product-image':mainImage,'[data-image-dialog] img':zoomImage,'[data-form-error]':error,'[data-product-price]':node(),'[data-mobile-price]':node(),'[data-availability]':node(),'h1':node({textContent:'Transit Pack'})};
 const product=node({querySelector:s=>map[s]||null});
 const document={documentElement:{lang:'en'},activeElement:add,getElementById:id=>id==='CartDrawer'?dialog:id==='StoreStatus'?status:null,querySelector:s=>s==='[data-cart-fragment="cart-drawer"]'?fragment:null,querySelectorAll:s=>s==='[data-product-root]'?[product]:s==='[data-cart-fragment]'?[fragment]:[],addEventListener:(name,fn)=>events.set(name,fn)};
 let adds=0;const requests=[];
 const fetch=async(url,opts)=>{if(String(url).endsWith('cart/add.js')){adds++;requests.push(JSON.parse(opts.body));return addResponse();}return {ok:true,json:async()=>String(url).endsWith('cart.js')?{item_count:1}:{'cart-drawer':'<div></div>'}};};
 const context={document,window:{FW:{root:'/',currency:'USD'},fetch},fetch,Intl,URL,location:{href:'https://fieldwork.test/products/transit-pack',origin:'https://fieldwork.test'},history:{replaceState(){}},FormData:class{get(){return '1';}},DOMParser:class{parseFromString(){return {querySelector:()=>({childNodes:[]})};}}};
 vm.runInNewContext(code,context);
 return {select,form,add,sticky,error,initials,preview,dialog,requests,get adds(){return adds;},submit:()=>form.listeners.submit({preventDefault(){}})};
}
test('shipped add handler uppercases initials, opens dialog and blocks repeated submission',async()=>{let release;const h=harness(()=>new Promise(r=>{release=()=>r({ok:true,json:async()=>({})});}));const first=h.submit();await h.submit();assert.equal(h.adds,1);assert.equal(h.add.disabled,true);release();await first;assert.equal(h.requests[0].items[0].properties.Initials,'IG');assert.equal(h.dialog.open,true);assert.equal(h.add.disabled,false);});
test('shipped handler displays a 422 stock message and unlocks add',async()=>{const h=harness(async()=>({ok:false,json:async()=>({description:'This variant is sold out.'})}));await h.submit();assert.match(h.error.textContent,/sold out/);assert.equal(h.add.disabled,false);assert.equal(h.dialog.open,false);});
test('shipped handler reports network ambiguity and does not retry the mutation',async()=>{const h=harness(async()=>{throw new Error('Connection lost.');});await h.submit();assert.equal(h.adds,1);assert.match(h.error.textContent,/Check your bag before trying again/);assert.equal(h.add.disabled,false);});
test('shipped variant handler disables both CTAs and rejects invalid initials',async()=>{const h=harness();h.select.value='10001';h.select.listeners.change();assert.equal(h.add.disabled,true);assert.equal(h.sticky.disabled,true);await h.submit();assert.equal(h.adds,0);h.initials.value='123';h.initials.listeners.input();assert.match(h.initials.validityMessage,/three letters/);});
