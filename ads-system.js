/* NewRawWorldManga ad placements: one slot per unique provider code, distributed through reader pages. */
(async function () {
  'use strict';
  if (window.__newRawWorldAdsLoaded || location.pathname.indexOf('/admin') === 0) return;
  window.__newRawWorldAdsLoaded = true;
  let config;
  try {
    const response = await fetch(new URL('/data/ads-config.json', location.origin), { cache: 'no-store' });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    config = await response.json();
  } catch (error) {
    console.warn('[Ads] Configuration could not be loaded.', error);
    return;
  }
  if (config.providerScriptsEnabled !== true) return;
  const enabled = Array.isArray(config.sections)
    ? config.sections.filter(s => s && s.enabled === true && typeof s.code === 'string' && s.code.trim())
    : [];
  // The same provider code is stored in nine repeat entries. Load each distinct code once
  // per page so repeated copies do not stack dozens of ads in the same location.
  const unique = [];
  const seen = new Set();
  enabled.forEach(section => {
    const src = (section.code.match(/<script[^>]+src=[\"']([^\"']+)/i) || [])[1];
    const key = src || section.code.trim();
    if (!seen.has(key)) { seen.add(key); unique.push(section); }
  });
  if (!unique.length) return;

  const reader = () => document.querySelector('#reader.reader, #reader, .reader, .pages');
  const slotExists = id => document.querySelector('[data-newraw-ad="' + CSS.escape(String(id)) + '"]');

  function createSlot(section) {
    const slot = document.createElement('aside');
    slot.className = 'newraw-ad-slot';
    slot.dataset.newrawAd = String(section.id || '');
    slot.setAttribute('aria-label', 'Advertisement');
    slot.style.cssText = 'box-sizing:border-box;width:100%;min-height:90px;margin:20px auto;padding:12px 0;display:flex;justify-content:center;align-items:center;clear:both;overflow:visible;position:relative;z-index:1;';
    const label = document.createElement('span');
    label.textContent = 'Advertisement';
    label.style.cssText = 'position:absolute;top:0;left:4px;font:10px/1.2 Arial,sans-serif;color:#999;';
    const content = document.createElement('div');
    content.className = 'newraw-ad-content';
    content.style.cssText = 'width:100%;min-height:90px;display:flex;justify-content:center;align-items:center;overflow:visible;';
    slot.append(label, content);
    const template = document.createElement('template');
    template.innerHTML = section.code;
    content.append(template.content.cloneNode(true));
    return { slot, content };
  }

  function runScripts(root) {
    const scripts = Array.from(root.querySelectorAll('script'));
    scripts.forEach(old => {
      const script = document.createElement('script');
      Array.from(old.attributes).forEach(a => script.setAttribute(a.name, a.value));
      script.text = old.textContent || '';
      if (script.src) {
        script.async = true;
        script.onerror = () => console.warn('[Ads] Provider script failed:', script.src);
      }
      old.replaceWith(script);
    });
  }

  function insert(section, target, position) {
    if (!section || slotExists(section.id)) return;
    const { slot, content } = createSlot(section);
    if (position === 'before') target.parentNode.insertBefore(slot, target);
    else if (position === 'after') target.parentNode.insertBefore(slot, target.nextSibling);
    else target.appendChild(slot);
    // Execute provider code only after the slot is in the live document.
    runScripts(content);
  }

  function installReaderAds() {
    const root = reader();
    if (!root) return;
    const images = Array.from(root.querySelectorAll('img')).filter(img => img.getClientRects().length || img.complete);
    // Wait for the chapter's asynchronous data render; never send all auto placements to the top.
    if (!images.length) return;
    const ads = unique;
    if (ads.length === 1) { insert(ads[0], images[0], 'before'); return; }

    // First unique code above the chapter, last below it, and the rest evenly spaced
    // between manga pages. This keeps ad blocks out of the image stack itself.
    insert(ads[0], root.firstElementChild || images[0], 'before');
    const middle = ads.slice(1, -1);
    middle.forEach((section, i) => {
      const ratio = (i + 1) / (middle.length + 1);
      const imageIndex = Math.min(images.length - 1, Math.max(0, Math.round(ratio * (images.length - 1))));
      const image = images[imageIndex];
      if (!slotExists(section.id)) insert(section, image, 'after');
    });
    insert(ads[ads.length - 1], root, 'append');
  }

  function installNonReaderAds() {
    if (reader()) return;
    const main = document.querySelector('main, #app, article');
    if (!main || !main.children.length) return;
    // On non-reader pages keep a single unobtrusive slot before content and one after it.
    insert(unique[0], main, 'before');
    if (unique.length > 1) insert(unique[unique.length - 1], main, 'after');
  }

  function install() {
    if (reader()) installReaderAds();
    else installNonReaderAds();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install, { once: true });
  else install();
  const observer = new MutationObserver(() => install());
  observer.observe(document.documentElement, { childList: true, subtree: true });
  let attempts = 0;
  const retry = setInterval(() => {
    install();
    if (++attempts >= 60) clearInterval(retry);
  }, 500);
})();
