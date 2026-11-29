/* NewRawWorldManga Ads Engine v2 — independent section-based banner placements.
 * External provider scripts are intentionally never evaluated.
 */
(() => {
  'use strict';
  if (window.__NRM_ADS_V2__) return;
  window.__NRM_ADS_V2__ = true;
  const CONFIG = '/data/ads-config.json';
  let cfg = null, root = null, observer = null, scheduled = false;
  const safeUrl = value => {
    try { const u = new URL(String(value || ''), location.href); return /^https?:$/.test(u.protocol) ? u.href : ''; }
    catch (_) { return ''; }
  };
  const sections = () => Array.isArray(cfg?.sections) ? cfg.sections :
    (Array.isArray(cfg?.ads) ? cfg.ads.map((a,i) => ({...a,id:a.id||'legacy-'+i, imageUrl:a.imageUrl, clickUrl:a.clickUrl, placement:a.placement, enabled:a.enabled, repeat:cfg.insertEvery||5, afterImage:cfg.insertEvery||5})) : []);
  function active(where) {
    return sections().filter(s => s && s.enabled === true && safeUrl(s.imageUrl) && safeUrl(s.clickUrl) &&
      (s.placement === where || s.placement === 'all'));
  }
  function makeBanner(s) {
    const box = document.createElement('aside');
    box.className = 'nrm-ad-slot';
    box.setAttribute('aria-label', 'Advertisement');
    box.dataset.adSection = String(s.id || '');
    const a = document.createElement('a');
    a.href = safeUrl(s.clickUrl); a.target = '_blank';
    a.rel = 'sponsored noopener noreferrer';
    a.style.cssText = 'display:block;text-align:center;margin:18px auto;max-width:100%';
    const img = document.createElement('img');
    img.src = safeUrl(s.imageUrl); img.alt = String(s.alt || 'Advertisement');
    img.loading = 'lazy'; img.decoding = 'async';
    const h = Math.max(60, Math.min(600, Number(s.maxHeight) || 280));
    img.style.cssText = 'display:block;width:auto;max-width:100%;height:auto;max-height:'+h+'px;margin:auto';
    a.appendChild(img); box.appendChild(a); return box;
  }
  function insertGroup(markerName, list, beforeNode) {
    const attr = 'data-' + markerName.replace(/[A-Z]/g, m => '-' + m.toLowerCase());
    if (!list.length || root.querySelector('[' + attr + ']')) return;
    const group = document.createElement('div');
    group.setAttribute(attr, '1'); group.className = 'nrm-ad-group';
    list.forEach(s => group.appendChild(makeBanner(s)));
    if (beforeNode) root.insertBefore(group, beforeNode); else root.appendChild(group);
  }
  function apply() {
    scheduled = false;
    if (!cfg || cfg.enabled !== true) return;
    root = document.querySelector('#reader,.reader,.pages,main') || document.body;
    insertGroup('nrmStart', active('start'), root.firstChild);
    const imgs = Array.from(root.querySelectorAll('img.page,.page img,img.chapter-page'));
    const middle = active('between');
    middle.forEach(s => {
      const every = Math.max(1, Math.min(100, Number(s.repeat || s.afterImage) || 5));
      imgs.forEach((img, i) => {
        if ((i + 1) % every !== 0 || !img.parentNode) return;
        const key = 'nrmDone' + String(s.id || 'ad').replace(/[^a-z0-9]/gi,'');
        if (img.dataset[key] === '1') return;
        img.dataset[key] = '1';
        img.parentNode.insertBefore(makeBanner(s), img.nextSibling);
      });
    });
    const end = active('end');
    if (end.length && imgs.length) insertGroup('nrmEnd', end, null);
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(apply);
  }
  fetch(CONFIG + '?v=' + Date.now(), {cache:'no-store'})
    .then(r => { if (!r.ok) throw new Error('Ads configuration unavailable'); return r.json(); })
    .then(data => {
      cfg = data;
      schedule();
      observer = new MutationObserver(schedule);
      observer.observe(document.body, {childList:true, subtree:true});
    })
    .catch(e => console.warn('[NRM Ads]', e.message));
})();