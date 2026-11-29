/* NewRawWorldManga first-party promotion system.
 * Unverified third-party provider scripts are deliberately not executed.
 */
(function () {
  'use strict';
  if (window.__newRawWorldAdsLoaded) return;
  window.__newRawWorldAdsLoaded = true;
  if (location.pathname.indexOf('/admin') === 0) return;
  const CONFIG_URL = new URL('/data/promotion-config.json', location.origin).href;
  const INLINE_EVERY_PAGES = 5;
  const MAX_INLINE_PROMOS = 3;

  function makePromo(position) {
    const slot = document.createElement('aside');
    slot.className = 'manga-ad-slot manga-house-promo';
    slot.dataset.newrawPromo = position;
    slot.setAttribute('aria-label', 'NewRawWorldManga site promotion');
    slot.style.cssText = 'box-sizing:border-box;width:min(calc(100% - 24px),728px);min-height:82px;margin:18px auto;padding:15px 18px;border:1px solid #29384d;border-radius:11px;background:linear-gradient(135deg,#101a2a,#15121b);color:#e8edf7;text-align:center;font:14px/1.55 system-ui,sans-serif;clear:both';
    const title = document.createElement('strong');
    title.textContent = 'Explore More Manga';
    title.style.cssText = 'display:block;font-size:15px;margin-bottom:4px';
    const note = document.createElement('span');
    note.textContent = 'Discover more chapters and latest releases on NewRawWorldManga.';
    note.style.cssText = 'display:block;color:#aebbd0;font-size:12px;margin-bottom:8px';
    const link = document.createElement('a');
    link.href = '/';
    link.textContent = 'Browse Manga';
    link.rel = 'noopener';
    link.style.cssText = 'display:inline-block;color:#9cc8ff;font-weight:700;text-decoration:none';
    slot.append(title, note, link);
    return slot;
  }

  function findReader() {
    return document.querySelector('#reader.reader, #reader, .reader');
  }

  function addChapterPromotions(reader) {
    let pageCount = 0;
    let inlineCount = 0;
    const processed = new WeakSet();

    function ensureTopPromo() {
      if (document.querySelector('[data-newraw-promo="chapter-top"]')) return;
      const intro = reader.querySelector('.chapter-copy') || document.querySelector('main > .copy');
      if (intro) intro.insertAdjacentElement('afterend', makePromo('chapter-top'));
      else if (reader.querySelector('img.page')) reader.insertBefore(makePromo('chapter-top'), reader.firstChild);
    }

    function processImage(img) {
      if (!(img instanceof HTMLImageElement) || !img.classList.contains('page') || processed.has(img)) return;
      processed.add(img);
      pageCount += 1;
      if (pageCount % INLINE_EVERY_PAGES !== 0 || inlineCount >= MAX_INLINE_PROMOS || !img.parentNode) return;
      img.insertAdjacentElement('afterend', makePromo('chapter-inline-' + (inlineCount + 1)));
      inlineCount += 1;
    }

    function scan(node) {
      if (!node || node.nodeType !== 1) return;
      if (node.matches && node.matches('img.page')) processImage(node);
      if (node.querySelectorAll) node.querySelectorAll('img.page').forEach(processImage);
      ensureTopPromo();
    }

    const observer = new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(scan)));
    observer.observe(reader, { childList: true, subtree: true });
    reader.querySelectorAll('img.page').forEach(processImage);
    ensureTopPromo();
  }

  function addGeneralPromotion() {
    if (document.querySelector('[data-newraw-promo="site"]')) return;
    const promo = makePromo('site');
    const hero = document.querySelector('.hero');
    const main = document.querySelector('main');
    if (hero) hero.insertAdjacentElement('afterend', promo);
    else if (main) main.insertAdjacentElement('afterbegin', promo);
    else if (document.body) document.body.insertBefore(promo, document.body.firstChild);
  }

  function install(config) {
    const sections = Array.isArray(config && config.sections) ? config.sections : [];
    if (!sections.some(section => section && section.enabled === true)) {
      console.info('[Ads] No enabled first-party promotion placements.');
      return;
    }
    const chapterPage = location.pathname === '/chapter.html' || location.pathname.indexOf('/chapters/') === 0;
    if (!chapterPage) {
      addGeneralPromotion();
      return;
    }
    const attach = () => {
      const reader = findReader();
      if (!reader) return false;
      addChapterPromotions(reader);
      return true;
    };
    if (attach()) return;
    const wait = new MutationObserver(() => { if (attach()) wait.disconnect(); });
    wait.observe(document.documentElement, { childList: true, subtree: true });
  }

  fetch(CONFIG_URL, { cache: 'no-store' })
    .then(response => { if (!response.ok) throw new Error('HTTP ' + response.status); return response.json(); })
    .then(install)
    .catch(error => console.warn('[Ads] Could not load ' + CONFIG_URL, error));
})();