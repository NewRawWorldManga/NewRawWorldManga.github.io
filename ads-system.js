/* NewRawWorldManga Ads / House Promotion System
 * Third-party ad scripts are intentionally not executed.
 * The configured external codes are unverified, so this file displays
 * first-party site promotions instead of loading unknown third-party content.
 */
(function () {
  'use strict';
  if (window.__newRawWorldAdsLoaded) return;
  window.__newRawWorldAdsLoaded = true;
  if (location.pathname.indexOf('/admin') === 0) return;

  const CONFIG_URL = new URL('/data/ads-config.json', location.origin).href;
  const MAX_PROMOS = 4;
  const PROMO_EVERY_PAGES = 5;

  function findReader() {
    return document.querySelector('#reader.reader, .reader') || document.querySelector('main');
  }

  function makePromo(index) {
    const slot = document.createElement('aside');
    slot.className = 'manga-ad-slot manga-house-promo';
    slot.setAttribute('aria-label', 'Site promotion');
    slot.style.cssText = 'box-sizing:border-box;width:min(calc(100% - 24px),728px);min-height:84px;margin:20px auto;padding:16px;border:1px solid #29384d;border-radius:10px;background:linear-gradient(135deg,#101a2a,#15121b);color:#e8edf7;text-align:center;font:14px/1.55 system-ui,sans-serif;clear:both';
    const title = document.createElement('strong');
    title.textContent = 'Explore More Manga';
    title.style.cssText = 'display:block;font-size:15px;margin-bottom:5px';
    const note = document.createElement('span');
    note.textContent = 'Discover more chapters and latest manga releases on NewRawWorldManga.';
    note.style.cssText = 'display:block;color:#aebbd0;font-size:12px;margin-bottom:9px';
    const link = document.createElement('a');
    link.href = '/';
    link.textContent = 'Browse Manga';
    link.rel = 'noopener';
    link.style.cssText = 'display:inline-block;color:#9cc8ff;font-weight:700;text-decoration:none';
    slot.dataset.promo = String(index + 1);
    slot.append(title, note, link);
    return slot;
  }

  function install(cfg) {
    const configured = Array.isArray(cfg.sections) ? cfg.sections : [];
    const enabled = configured.filter(section => section && section.enabled === true);
    if (!enabled.length) {
      console.info('[Ads] No enabled placements; no house promotions inserted.');
      return;
    }

    const attachWhenReady = () => {
      const reader = findReader();
      if (!reader) return false;
      attach(reader);
      return true;
    };

    if (attachWhenReady()) return;
    const wait = new MutationObserver(() => {
      if (attachWhenReady()) wait.disconnect();
    });
    wait.observe(document.documentElement, { childList: true, subtree: true });
  }

  function attach(reader) {
    let pagesSeen = 0;
    let promosAdded = 0;
    const processed = new WeakSet();

    function processImage(img) {
      if (!(img instanceof HTMLImageElement) || !img.classList.contains('page') || processed.has(img)) return;
      processed.add(img);
      pagesSeen += 1;
      if (pagesSeen % PROMO_EVERY_PAGES !== 0 || promosAdded >= MAX_PROMOS || !img.parentNode) return;
      img.parentNode.insertBefore(makePromo(promosAdded), img.nextSibling);
      promosAdded += 1;
    }

    function scan(node) {
      if (!node || node.nodeType !== 1) return;
      if (node.matches && node.matches('img.page')) processImage(node);
      if (node.querySelectorAll) node.querySelectorAll('img.page').forEach(processImage);
    }

    const observer = new MutationObserver(records => {
      records.forEach(record => record.addedNodes.forEach(scan));
    });
    observer.observe(reader, { childList: true, subtree: true });
    reader.querySelectorAll('img.page').forEach(processImage);
    console.info('[Ads] Safe first-party house-promotion mode active. Third-party scripts were not executed.');
  }

  fetch(CONFIG_URL, { cache: 'no-store' })
    .then(response => {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    })
    .then(install)
    .catch(error => console.warn('[Ads] Could not load ' + CONFIG_URL, error));
})();
