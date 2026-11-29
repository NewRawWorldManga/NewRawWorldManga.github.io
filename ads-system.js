/* NewRawWorldManga Ads System — rebuilt from scratch.
 * Safe banner creatives only: image + destination link; no third-party scripts.
 */
(() => {
  'use strict';
  if (window.__NRM_ADS_SYSTEM__) return;
  window.__NRM_ADS_SYSTEM__ = true;
  const CONFIG='/data/ads-config.json', SLOT='nrm-ad-slot';
  let config=null, root=null, observer=null;
  const active=(where)=>(Array.isArray(config?.ads)?config.ads:[]).filter(a=>a&&a.enabled===true&&a.imageUrl&&a.clickUrl&&(a.placement===where||a.placement==='all'));
  function makeAd(ad){
    const box=document.createElement('aside');box.className=SLOT;box.setAttribute('aria-label','Advertisement');
    const link=document.createElement('a');link.href=ad.clickUrl;link.target='_blank';link.rel='sponsored noopener noreferrer';
    link.style.cssText='display:block;text-align:center;margin:16px auto;max-width:100%';
    const img=document.createElement('img');img.src=ad.imageUrl;img.alt=ad.alt||'Advertisement';img.loading='lazy';img.decoding='async';
    img.style.cssText='display:block;width:auto;max-width:100%;height:auto;max-height:'+Math.max(60,Math.min(600,Number(ad.maxHeight)||280))+'px;margin:auto';
    link.appendChild(img);box.appendChild(link);return box;
  }
  function apply(){
    if(!config||config.enabled!==true)return;
    root=document.querySelector('#reader,.reader,.pages,main')||document.body;
    const start=active('start'),middle=active('between'),end=active('end');
    if(start.length&&!root.querySelector('[data-nrm-start]')){
      const marker=document.createElement('div');marker.dataset.nrmStart='1';marker.className='nrm-ad-group';
      start.forEach(a=>marker.appendChild(makeAd(a)));root.insertBefore(marker,root.firstChild);
    }
    const imgs=Array.from(root.querySelectorAll('img.page,.page img,img.chapter-page'));
    const every=Math.max(1,Math.min(100,Number(config.insertEvery)||5));
    imgs.forEach((img,i)=>{
      if(!middle.length||(i+1)%every!==0||img.dataset.nrmAdDone==='1'||!img.parentNode)return;
      img.dataset.nrmAdDone='1';const ad=middle[Math.floor(i/every)%middle.length];img.parentNode.insertBefore(makeAd(ad),img.nextSibling);
    });
    if(end.length&&imgs.length&&!root.querySelector('[data-nrm-end]')){
      const marker=document.createElement('div');marker.dataset.nrmEnd='1';marker.className='nrm-ad-group';
      end.forEach(a=>marker.appendChild(makeAd(a)));root.appendChild(marker);
    }
  }
  fetch(CONFIG+'?v='+Date.now(),{cache:'no-store'})
    .then(r=>{if(!r.ok)throw Error('Ads configuration unavailable');return r.json()})
    .then(c=>{config=c;apply();observer=new MutationObserver(()=>apply());observer.observe(document.body,{childList:true,subtree:true});})
    .catch(e=>console.warn('[NRM Ads]',e.message));
})();