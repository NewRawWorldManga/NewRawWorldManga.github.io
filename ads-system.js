/* NewRawWorldManga Ads System — rebuilt from scratch.
 * Uses only ordinary image/link creatives. No third-party JavaScript execution.
 */
(() => {
  'use strict';
  if (window.__NRM_ADS_SYSTEM__) return;
  window.__NRM_ADS_SYSTEM__ = true;

  const CONFIG = '/data/ads-config.json';
  const SLOT = 'nrm-ad-slot';
  const esc = (value) => String(value || '').replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  })[c]);

  function activeAds(config, placement) {
    return (Array.isArray(config.ads) ? config.ads : [])
      .filter(ad => ad && ad.enabled === true && ad.imageUrl && ad.clickUrl &&
        (ad.placement === placement || ad.placement === 'all'));
  }

  function makeAd(ad) {
    const wrap = document.createElement('aside');
    wrap.className = SLOT;
    wrap.setAttribute('aria-label', 'Advertisement');
    const link = document.createElement('a');
    link.href = ad.clickUrl;
    link.target = '_blank';
    link.rel = 'sponsored noopener noreferrer';
    link.style.cssText = 'display:block;text-align:center;margin:16px auto;max-width:100%;';
    const img = document.createElement('img');
    img.src = ad.imageUrl;
    img.alt = ad.alt || 'Advertisement';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.style.cssText = 'display:block;width:auto;max-width:100%;height:auto;max-height:' +
      Math.max(60, Math.min(600, Number(ad.maxHeight) || 280)) + 'px;margin:auto;';
    link.appendChild(img);
    wrap.appendChild(link);
    return wrap;
  }

  function insertGroup(ads, parent, before) {
    if (!parent || !ads.length) return;
    const frag = document.createDocumentFragment();
    ads.forEach(ad => frag.appendChild(makeAd(ad)));
    parent.insertBefore(frag, before || null);
  }

  function install(config) {
    if (!config || config.enabled !== true) return;
    const root = document.querySelector('#reader, .reader, main') || document.body;
    const start = activeAds(config, 'start');
    const middle = activeAds(config, 'between');
    const end = activeAds(config, 'end');

    insertGroup(start, root, root.firstChild);

    const pages = Array.from(root.querySelectorAll('img.page, .page img, img.chapter-page'));
    const every = Math.max(1, Math.min(100, Number(config.insertEvery) || 5));
    pages.forEach((img, index) => {
      if (!middle.length || (index + 1) % every !== 0 || !img.parentNode) return;
      const ad = middle[Math.floor(index / every) % middle.length];
      const next = img.nextElementSibling;
      if (next && next.classList && next.classList.contains(SLOT)) return;
      img.parentNode.insertBefore(makeAd(ad), img.nextSibling);
    });

    insertGroup(end, root, null);
  }

  fetch(CONFIG + '?v=' + Date.now(), { cache: 'no-store' })
    .then(response => {
      if (!response.ok) throw new Error('Could not load ads configuration');
      return response.json();
    })
    .then(install)
    .catch(error => console.warn('[NRM Ads]', error.message));
})();
