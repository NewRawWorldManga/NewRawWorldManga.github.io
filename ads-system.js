/* NewRawWorldManga Ads System
 * Inserts safe ad placeholders between manga pages.
 * Third-party ad scripts are intentionally not executed until verified.
 */
(function(){
'use strict';
if(window.__newRawWorldAdsLoaded)return;
window.__newRawWorldAdsLoaded=true;
if(location.pathname.indexOf('/admin')===0)return;

const CONFIG_URL=new URL('/data/ads-config.json',location.origin).href;

function findReader(){
  return document.querySelector('#reader.reader,.reader')||document.querySelector('main');
}
function install(cfg){
  const sections=Array.isArray(cfg.sections)
    ?cfg.sections.filter(s=>s&&s.enabled===true&&String(s.code||'').trim())
    :[];
  if(!sections.length){
    console.warn('[Ads] No enabled ad sections found in configuration.');
    return;
  }

  let reader=findReader();
  if(!reader){
    const waitForReader=new MutationObserver(()=>{
      reader=findReader();
      if(reader){
        waitForReader.disconnect();
        attach(reader,sections);
      }
    });
    waitForReader.observe(document.documentElement,{childList:true,subtree:true});
    return;
  }
  attach(reader,sections);
}

function attach(reader,sections){
  let nextSection=0;
  let pageCount=0;
  const processed=new WeakSet();

  function addSlots(img){
    if(!(img instanceof HTMLImageElement)||!img.classList.contains('page')||processed.has(img))return;
    processed.add(img);
    const currentIndex=pageCount++;
    const count=(currentIndex%3===2)?2:1;
    if(!img.parentNode)return;

    let anchor=img;
    for(let n=0;n<count&&nextSection<sections.length;n++){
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
    if(!node||node.nodeType!==1)return;
    if(node.matches&&node.matches('img.page'))addSlots(node);
    if(node.querySelectorAll)node.querySelectorAll('img.page').forEach(addSlots);
  }

  // Watch first, then scan, so images added during startup cannot be missed.
  const observer=new MutationObserver(records=>{
    records.forEach(record=>record.addedNodes.forEach(scan));
  });
  observer.observe(reader,{childList:true,subtree:true});
  reader.querySelectorAll('img.page').forEach(addSlots);

  console.info('[Ads] Placeholder renderer active:',sections.length,'configured slots.');
  if(cfgScriptsNotVerified())console.info('[Ads] External provider scripts remain disabled pending verification.');
}
function cfgScriptsNotVerified(){return true;}

fetch(CONFIG_URL,{cache:'no-store'})
  .then(response=>{if(!response.ok)throw new Error('HTTP '+response.status);return response.json();})
  .then(install)
  .catch(error=>console.warn('[Ads] Could not load '+CONFIG_URL,error));
})();