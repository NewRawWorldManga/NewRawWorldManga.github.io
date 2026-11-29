/* NewRawWorldManga Ads System v4
 * Placement engine: start / between images / end.
 * Safety: provider loading is OFF unless explicitly verified in config.
 * Only same-origin script URLs are accepted; third-party network scripts are rejected.
 */
(function () {
  'use strict';
  if (window.__nrmAdsV4Loaded) return;
  window.__nrmAdsV4Loaded = true;

  const CONFIG_URL = '/data/ads-config.json';
  const SLOT_CLASS = 'nrm-ad-slot';
  const SCRIPT_SELECTOR = 'script[src]';
  const sameOrigin = (value) => {
    try { return new URL(value, location.href).origin === location.origin; }
    catch (_) { return false; }
  };

  function getScriptSources(code) {
    const doc = new DOMParser().parseFromString(String(code || ''), 'text/html');
    return Array.from(doc.querySelectorAll(SCRIPT_SELECTOR))
      .map((node) => node.getAttribute('src'))
      .filter(Boolean)
      .filter(sameOrigin);
  }

  function buildFrame(section, sources) {
    const frame = document.createElement('iframe');
    frame.className = SLOT_CLASS;
    frame.title = 'Advertisement';
    frame.loading = 'lazy';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.width = '100%';
    frame.height = String(Math.max(50, Math.min(600, Number(section.height) || 250)));
    frame.style.cssText = 'display:block;width:100%;max-width:100%;height:' + frame.height +
      'px;margin:12px auto;border:0;background:transparent;overflow:hidden';
    const scripts = sources.map((src) => '<script src="' +
      String(src).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;') +
      '" async><\/script>').join('');
    frame.srcdoc = '<!doctype html><html><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<style>html,body{margin:0;padding:0;background:transparent;overflow:hidden}</style>' +
      '</head><body>' + scripts + '</body></html>';
    return frame;
  }

  function makeSlot(section, sources) {
    const wrapper = document.createElement('div');
    wrapper.className = 'nrm-ad-placement';
    wrapper.dataset.adId = String(section.id || '');
    wrapper.appendChild(buildFrame(section, sources));
    return wrapper;
  }

  function insertAtStart(section, sources, reader) {
    const target = reader || document.querySelector('main') || document.body;
    if (target) target.insertBefore(makeSlot(section, sources), target.firstChild);
  }

  function insertAtEnd(section, sources, reader) {
    const target = reader || document.querySelector('main') || document.body;
    if (target) target.appendChild(makeSlot(section, sources));
  }

  function insertBetween(section, sources, reader) {
    const root = reader || document.querySelector('.pages, .reader, main') || document;
    const images = Array.from(root.querySelectorAll('img.page, .page img, .pages img, .reader img'))
      .filter((img) => !img.closest('.nrm-ad-placement'));
    if (!images.length) return;
    const interval = Math.max(1, Math.min(100, Number(section.between) || 5));
    images.forEach((img, index) => {
      if ((index + 1) % interval !== 0 || !img.parentNode) return;
      const next = img.nextElementSibling;
      if (next && next.classList && next.classList.contains('nrm-ad-placement')) return;
      img.parentNode.insertBefore(makeSlot(section, sources), img.nextSibling);
    });
  }

  function install(config) {
    const reader = document.querySelector('.reader, #reader, .pages');
    const sections = Array.isArray(config.sections) ? config.sections : [];

    // Never execute saved provider code unless both switches explicitly confirm verification.
    if (config.providerScriptsEnabled !== true || config.scriptsVerified !== true) {
      document.querySelectorAll('.ad-slot[data-ad-slot]').forEach((slot) => slot.remove());
      return;
    }

    const active = sections.filter((section) => section && section.enabled === true && section.code);
    active.forEach((section) => {
      const sources = getScriptSources(section.code);
      // Third-party scripts are deliberately rejected; only site-hosted scripts may run.
      if (!sources.length) return;
      const placement = String(section.placement || 'between').toLowerCase();
      if (placement === 'start') insertAtStart(section, sources, reader);
      else if (placement === 'end') insertAtEnd(section, sources, reader);
      else if (placement === 'between' || placement === 'auto') insertBetween(section, sources, reader);
    });
  }

  fetch(CONFIG_URL + '?v=' + Date.now(), { cache: 'no-store' })
    .then((response) => {
      if (!response.ok) throw new Error('Ads configuration unavailable');
      return response.json();
    })
    .then(install)
    .catch((error) => console.warn('[NewRawWorldManga Ads]', error.message));
})();
