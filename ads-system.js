/* NewRawWorldManga Ads System — merged section-based placement engine.
 * Compatible with source-style independent slots. Only safe image + destination creatives render.
 * Arbitrary third-party JavaScript / HTML ad snippets are deliberately never executed.
 */
(() => {
  'use strict';
  if (window.__NRM_ADS_SYSTEM_V2__) return;
  window.__NRM_ADS_SYSTEM_V2__ = true;
  const CONFIG='/data/ads-config.json';
  const hideOldPlaceholders=()=>{if(document.getElementById('nrm-hide-empty-ad-slots'))return;const s=document.createElement('style');s.id='nrm-hide-empty-ad-slots';s.textContent='.ad-slot{display:none!important}';document.head.appendChild(s)};
  let cfg=null, queued=false;
  const validUrl=(v)=>{try{const u=new URL(String(v||''),location.href);return u.protocol==='https:'||u.protocol==='http:'}catch(_){return false}};
  const root=()=>document.querySelector('#reader,.reader,.pages,main')||document.body;
  const make=(a)=>{
    const box=document.createElement('aside');box.className='nrm-ad-slot';box.setAttribute('aria-label','Advertisement');
    const link=document.createElement('a');link.href=a.clickUrl;link.target='_blank';link.rel='sponsored noopener noreferrer';link.style.cssText='display:block;text-align:center;margin:18px auto;max-width:100%';
    const img=document.createElement('img');img.src=a.imageUrl;img.alt=a.alt||'Advertisement';img.loading='lazy';img.decoding='async';
    img.style.cssText='display:block;width:auto;max-width:100%;height:auto;max-height:'+Math.max(60,Math.min(600,Number(a.maxHeight)||280))+'px;margin:auto';
    link.appendChild(img);box.appendChild(link);return box;
  };
  const list=()=> {
    const rows=[...(Array.isArray(cfg?.sections)?cfg.sections:[]),...(Array.isArray(cfg?.ads)?cfg.ads:[])];
    return rows.filter(a=>a&&a.enabled===true&&validUrl(a.imageUrl)&&validUrl(a.clickUrl)&&a.imageUrl&&a.clickUrl);
  };
  function apply(){
    if(!cfg||cfg.enabled===false)return;
    hideOldPlaceholders();
    const r=root();if(!r)return;
    const rows=list(),imgs=Array.from(r.querySelectorAll('img.page,.page img,img.chapter-page'));
    rows.forEach((a,i)=>{
      const p=String(a.placement||'between').toLowerCase(),id=String(a.id||('ad-'+i));
      if(r.querySelector('[data-nrm-ad-id="'+CSS.escape(id)+'"]'))return;
      const box=make(a);box.dataset.nrmAdId=id;
      if(p==='start'){r.insertBefore(box,r.firstChild);return}
      if(p==='end'){r.appendChild(box);return}
      if(p==='between'){
        const after=Math.max(1,Math.min(100,Number(a.afterImage||a.between)||Number(cfg.insertEvery)||5));
        const repeat=Math.max(1,Math.min(20,Number(a.repeat)||1));
        const targets=[];
        for(let n=after;n<=imgs.length&&targets.length<repeat;n+=Math.max(1,Number(a.every)||after))targets.push(imgs[n-1]);
        if(targets.length){targets.forEach((img,j)=>{const el=j===0?box:make(a);el.dataset.nrmAdId=j===0?id:(id+'-'+j);if(img?.parentNode)img.parentNode.insertBefore(el,img.nextSibling)})}
      }
    });
  }
  function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;apply()})}
  fetch(CONFIG+'?v='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Ads config HTTP '+r.status);return r.json()})
    .then(data=>{cfg=data;apply();new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});})
    .catch(e=>console.warn('[NRM Ads]',e.message));
})();