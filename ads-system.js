/* NewRawWorldManga Ads System
 * Safe placement preview: never executes unverified third-party ad code.
 * Replace with a verified provider integration before serving live creatives.
 */
(async function(){
'use strict';
if(window.__newRawWorldAdsLoaded)return;
window.__newRawWorldAdsLoaded=true;
if(location.pathname.indexOf('/admin')===0)return;

let cfg;
try{
  const response=await fetch('/data/ads-config.json?v='+Date.now(),{cache:'no-store'});
  if(!response.ok)throw new Error('Ad configuration unavailable');
  cfg=await response.json();
}catch(error){
  console.warn('[Ads] Could not load ad configuration.',error);
  return;
}

const sections=Array.isArray(cfg.sections)
  ?cfg.sections.filter(section=>section&&section.enabled===true&&String(section.code||'').trim())
  :[];
if(!sections.length)return;

const reader=document.querySelector('#reader.reader,.reader')||document.querySelector('main');
if(!reader)return;
const images=Array.from(reader.querySelectorAll('img.page'));
if(!images.length)return;

function makeSafePlaceholder(section,index){
  const slot=document.createElement('aside');
  slot.className='manga-ad-slot manga-ad-placeholder';
  slot.dataset.adSection=section.id||String(index+1);
  slot.setAttribute('aria-label','Advertisement placeholder');
  slot.style.cssText=[
    'box-sizing:border-box','width:min(100% - 24px,728px)','min-height:90px',
    'margin:18px auto','padding:22px 12px','display:flex',
    'flex-direction:column','justify-content:center','align-items:center',
    'gap:6px','clear:both','border:1px dashed #465064',
    'border-radius:8px','background:#10141d','color:#aeb8c8',
    'text-align:center','font:12px/1.5 Arial,sans-serif'
  ].join(';');
  const label=document.createElement('strong');
  label.textContent='Advertisement';
  label.style.cssText='font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#c4ccda';
  const note=document.createElement('span');
  note.textContent='Ad space — provider code awaiting verification';
  note.style.cssText='font-size:11px;color:#8792a5';
  slot.append(label,note);
  return slot;
}

const placements=[];
images.forEach((image,index)=>{
  placements.push({image});
  if((index+1)%3===0)placements.push({image});
});

const count=Math.min(sections.length,placements.length);
for(let index=0;index<count;index++){
  const image=placements[index].image;
  if(!image.parentNode)continue;
  image.parentNode.insertBefore(makeSafePlaceholder(sections[index],index),image.nextSibling);
}
if(sections.length>placements.length){
  console.info('[Ads] '+(sections.length-placements.length)+' enabled sessions have no image placement on this chapter.');
}
if(cfg.scriptsVerified!==true){
  console.info('[Ads] Displaying safe placeholders only. Third-party ad scripts are not executed.');
}
})();