/* NewRawWorldManga Ads System — configurable placement; third-party scripts stay disabled until verified. */
(async function(){
'use strict';
if(window.__newRawWorldAdsLoaded)return;
window.__newRawWorldAdsLoaded=true;
if(location.pathname.indexOf('/admin')===0)return;
let cfg;
try{const res=await fetch('/data/ads-config.json?v='+Date.now(),{cache:'no-store'});if(!res.ok)return;cfg=await res.json()}catch(e){return}
const sections=Array.isArray(cfg.sections)?cfg.sections.filter(s=>s&&s.enabled===true&&String(s.code||'').trim()):[];
if(!sections.length)return;
if(cfg.scriptsVerified!==true)return;
const reader=document.querySelector('#reader.reader,.reader')||document.querySelector('main');
if(!reader)return;
const images=Array.from(reader.querySelectorAll('img.page'));
if(!images.length)return;
function makeSlot(s){
 const box=document.createElement('div');box.className='manga-ad-slot';box.dataset.adSection=s.id;
 box.style.cssText='width:100%;min-height:90px;margin:18px auto;padding:10px 0;display:flex;justify-content:center;align-items:center;clear:both;overflow:visible;position:relative;';
 const tag=document.createElement('span');tag.textContent='Advertisement';tag.style.cssText='position:absolute;top:0;left:0;font:10px Arial,sans-serif;color:#888;';
 box.appendChild(tag);
 const content=document.createElement('div');content.className='manga-ad-content';content.style.cssText='width:100%;display:flex;justify-content:center;align-items:center;';box.appendChild(content);
 content.innerHTML=String(s.code);
 const scripts=Array.from(content.querySelectorAll('script'));
 let chain=Promise.resolve();
 scripts.forEach(old=>{chain=chain.then(()=>new Promise(resolve=>{const fresh=document.createElement('script');Array.from(old.attributes).forEach(a=>fresh.setAttribute(a.name,a.value));fresh.text=old.textContent||'';if(fresh.src){fresh.async=false;fresh.onload=resolve;fresh.onerror=resolve;setTimeout(resolve,7000)}else{old.replaceWith(fresh);resolve()}if(old.isConnected)old.replaceWith(fresh)}))});
 return box;
}
const slots=[];
images.forEach((img,i)=>{slots.push({image:img,position:'after'});if((i+1)%3===0)slots.push({image:img,position:'after'});});
const start=[],end=[];
sections.forEach((s,i)=>{if(i<slots.length){const target=slots[i];const box=makeSlot(s);target.image.parentNode.insertBefore(box,target.image.nextSibling);/* keep repeated slots adjacent, not nested */}else if(i%2===0)start.push(s);else end.push(s)});
function addEdge(items,where){items.forEach(s=>{const box=makeSlot(s);if(where==='start'){const copy=reader.querySelector('.chapter-copy');if(copy&&copy.nextSibling)reader.insertBefore(box,copy.nextSibling);else reader.insertBefore(box,reader.firstChild)}else{const related=reader.querySelector('.related');if(related)reader.insertBefore(box,related);else reader.appendChild(box)}})}
addEdge(start,'start');addEdge(end,'end');
})();