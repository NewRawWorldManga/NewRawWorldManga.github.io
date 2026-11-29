/* NewRawWorldManga Ads System
 * Renders safe ad placeholders in chapter readers.
 * Unverified third-party scripts are never executed.
 */
(function(){
'use strict';
if(window.__newRawWorldAdsLoaded)return;
window.__newRawWorldAdsLoaded=true;
if(location.pathname.indexOf('/admin')===0)return;

const CONFIG_URL='/data/ads-config.json?v='+Date.now();
function start(cfg){
  const sections=Array.isArray(cfg.sections)
    ?cfg.sections.filter(s=>s&&s.enabled===true&&String(s.code||'').trim())
    :[];
  if(!sections.length)return;

  const reader=document.querySelector('#reader.reader,.reader')||document.querySelector('main');
  if(!reader)return;

  let nextSection=0;
  function addSlots(image){
    if(!(image instanceof HTMLImageElement)||!image.classList.contains('page'))return;
    if(image.dataset.newRawAdsProcessed==='1')return;
    image.dataset.newRawAdsProcessed='1';
    if(!image.parentNode)return;

    const imageIndex=reader.querySelectorAll('img.page[data-new-raw-ads-processed="1"]').length-1;
    const slots=imageIndex%3===2?2:1;
    let anchor=image;
    for(let n=0;n<slots&&nextSection<sections.length;n++){
      const section=sections[nextSection];
      const slot=document.createElement('aside');
      slot.className='manga-ad-slot manga-ad-placeholder';
      slot.dataset.adSection=section.id||String(nextSection+1);
      slot.setAttribute('aria-label','Advertisement placeholder');
      slot.style.cssText='box-sizing:border-box;width:min(calc(100% - 24px),728px);min-height:90px;margin:18px auto;padding:22px 12px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:6px;clear:both;border:1px dashed #465064;border-radius:8px;background:#10141d;color:#aeb8c8;text-align:center;font:12px/1.5 Arial,sans-serif';
      const label=document.createElement('strong');
      label.textContent='Advertisement';
      label.style.cssText='font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#c4ccda';
      const note=document.createElement('span');
      note.textContent='Ad space — provider code awaiting verification';
      note.style.cssText='font-size:11px;color:#8792a5';
      slot.append(label,note);
      anchor.parentNode.insertBefore(slot,anchor.nextSibling);
      anchor=slot;
      nextSection++;
    }
  }

  function scan(node){
    if(node.nodeType!==1)return;
    if(node.matches&&node.matches('img.page'))addSlots(node);
    if(node.querySelectorAll)node.querySelectorAll('img.page').forEach(addSlots);
  }

  reader.querySelectorAll('img.page').forEach(addSlots);
  const observer=new MutationObserver(records=>{
    for(const record of records){
      record.addedNodes.forEach(scan);
    }
  });
  observer.observe(reader,{childList:true,subtree:true});

  if(cfg.scriptsVerified!==true){
    console.info('[Ads] Safe placeholders enabled; unverified external ad scripts were not executed.');
  }
}
fetch(CONFIG_URL,{cache:'no-store'})
  .then(response=>{if(!response.ok)throw new Error('HTTP '+response.status);return response.json();})
  .then(start)
  .catch(error=>console.warn('[Ads] Configuration could not be loaded.',error));
})();