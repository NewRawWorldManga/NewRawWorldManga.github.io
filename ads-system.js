/* NewRawWorldManga Ads System
 * Safe ad-slot renderer. Third-party scripts are intentionally not executed
 * until the provider code has been independently verified.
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

function makePlaceholder(section,index){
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

let rendered=false;
function renderSlots(){
  if(rendered)return;
  const images=Array.from(reader.querySelectorAll('img.page'));
  if(!images.length)return;
  rendered=true;

  let sectionIndex=0;
  images.forEach((image,imageIndex)=>{
    if(!image.parentNode)return;
    const slotsAfterImage= imageIndex%3===2 ? 2 : 1;
    let anchor=image;
    for(let n=0;n<slotsAfterImage&&sectionIndex<sections.length;n++){
      const slot=makePlaceholder(sections[sectionIndex],sectionIndex);
      anchor.parentNode.insertBefore(slot,anchor.nextSibling);
      anchor=slot;
      sectionIndex++;
    }
  });

  if(sections.length>sectionIndex){
    console.info('[Ads] '+(sections.length-sectionIndex)+' enabled sessions have no image placement on this chapter.');
  }
  if(cfg.scriptsVerified!==true){
    console.info('[Ads] Safe placeholders displayed; unverified third-party scripts were not executed.');
  }
}

renderSlots();
if(!rendered){
  const observer=new MutationObserver(()=>{
    renderSlots();
    if(rendered)observer.disconnect();
  });
  observer.observe(reader,{childList:true,subtree:true});
  // Retry once the browser has completed the current rendering task.
  requestAnimationFrame(()=>{
    renderSlots();
    if(rendered)observer.disconnect();
  });
}
})();