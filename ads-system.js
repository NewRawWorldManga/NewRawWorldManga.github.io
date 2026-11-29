/* NewRawWorldManga third-party ad delivery system. */
(async function () {
  'use strict';
  if (window.__newRawWorldAdsLoaded || location.pathname.indexOf('/admin') === 0) return;
  window.__newRawWorldAdsLoaded = true;
  const CONFIG_URL = new URL('/data/ads-config.json', location.origin).href;
  let config;
  try {
    const response = await fetch(CONFIG_URL, { cache: 'no-store' });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    config = await response.json();
  } catch (error) {
    console.warn('[Ads] Configuration could not be loaded.', error);
    return;
  }
  if (config.providerScriptsEnabled !== true) {
    console.info('[Ads] Provider delivery is OFF (master switch).');
    return;
  }
  const sections = Array.isArray(config.sections)
    ? config.sections.filter(s => s && s.enabled === true && typeof s.code === 'string' && s.code.trim())
    : [];
  if (!sections.length) {
    console.info('[Ads] No enabled ad sections.');
    return;
  }
  const reader = () => document.querySelector('#reader.reader, #reader, .reader, .pages, main, article') || document.body;
  const existing = id => document.querySelector('[data-newraw-ad="' + String(id).replace(/"/g, '\\"') + '"]');
  function makeSlot(section) {
    const slot = document.createElement('aside');
    slot.className = 'newraw-ad-slot';
    slot.dataset.newrawAd = String(section.id || '');
    slot.setAttribute('aria-label', 'Advertisement');
    slot.style.cssText = 'box-sizing:border-box;width:100%;min-height:90px;margin:18px auto;padding:10px 0;display:flex;justify-content:center;align-items:center;clear:both;overflow:visible;position:relative;z-index:1;';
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
  function activateScripts(root) {
    const scripts = Array.from(root.querySelectorAll('script'));
    function next(index) {
      if (index >= scripts.length) return;
      const old = scripts[index];
      if (!old.parentNode) return next(index + 1);
      const script = document.createElement('script');
      Array.from(old.attributes).forEach(a => script.setAttribute(a.name, a.value));
      script.text = old.textContent || '';
      if (script.src) {
        script.async = true;
        script.onload = () => next(index + 1);
        script.onerror = () => { console.warn('[Ads] Provider script failed:', script.src); next(index + 1); };
        old.parentNode.replaceChild(script, old);
      } else {
        old.parentNode.replaceChild(script, old);
        next(index + 1);
      }
    }
    next(0);
  }
  function place(section) {
    const id = section.id || '';
    if (!id || existing(id)) return;
    const { slot, content } = makeSlot(section);
    const root = reader();
    const placement = String(section.placement || 'auto').toLowerCase();
    let inserted = false;
    if (placement === 'between' || placement === 'auto') {
      const images = Array.from(document.querySelectorAll('#reader img, .reader img, .pages img, main img')).filter(img => img.getClientRects().length);
      const after = Math.max(1, parseInt(section.between || section.afterImage || 5, 10) || 5);
      if (images.length >= after && images[after - 1].parentNode) {
        images[after - 1].insertAdjacentElement('afterend', slot);
        inserted = true;
      } else if (placement === 'between') {
        return;
      }
    }
    if (!inserted) {
      if (placement === 'end') {
        if (root === document.body) root.appendChild(slot);
        else root.insertAdjacentElement('afterend', slot);
      } else {
        if (root === document.body) root.insertBefore(slot, root.firstChild);
        else root.insertAdjacentElement('beforebegin', slot);
      }
    }
    // Execute provider code only after its slot is attached to the live document.
    activateScripts(content);
  }
  function install() { sections.forEach(place); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install, { once: true });
  else install();
  const observer = new MutationObserver(install);
  observer.observe(document.documentElement, { childList: true, subtree: true });
  let attempts = 0;
  const retry = setInterval(() => {
    install();
    if (++attempts >= 40) clearInterval(retry);
  }, 500);
})();
