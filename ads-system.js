/* NewRawWorldManga — Adsterra Social Bar loader.
 * Social Bar is a page-level floating format, not an inline placement.
 * Keep all 39 Admin section records, but execute only ONE unique Social Bar
 * code per page. Rotate between enabled unique codes on later page loads.
 * Ad display frequency is controlled by the ad provider.
 */
(function () {
  'use strict';

  if (window.__newRawWorldSocialBarLoaded || /^\/admin(?:\/|$)/.test(location.pathname)) return;
  window.__newRawWorldSocialBarLoaded = true;
  console.info('[Social Bar] Loader started:', location.pathname);

  function extractScript(code) {
    var template = document.createElement('template');
    template.innerHTML = code;
    return Array.from(template.content.querySelectorAll('script'));
  }

  function appendProviderCode(code) {
    var template = document.createElement('template');
    template.innerHTML = code;
    var scripts = Array.from(template.content.querySelectorAll('script'));

    function appendToBody() {
      if (!document.body) {
        document.addEventListener('DOMContentLoaded', appendToBody, { once: true });
        return;
      }

      if (!scripts.length) {
        document.body.appendChild(template.content.cloneNode(true));
        return;
      }

      // Execute this selected code once. Never duplicate the same provider script.
      scripts.forEach(function (oldScript) {
        var script = document.createElement('script');
        Array.from(oldScript.attributes).forEach(function (attribute) {
          script.setAttribute(attribute.name, attribute.value);
        });
        script.text = oldScript.textContent || '';
        if (script.src) {
          script.addEventListener('load', function () { console.info('[Social Bar] Provider script loaded.'); }, { once: true });
          script.addEventListener('error', function () { console.error('[Social Bar] Provider script failed to load:', script.src); }, { once: true });
        }
        document.body.appendChild(script);
      });
    }

    appendToBody();
  }

  fetch('/data/ads-config.json?v=' + Date.now(), { cache: 'no-store' })
    .then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    })
    .then(function (config) {
      if (!config || config.providerScriptsEnabled !== true || !Array.isArray(config.sections)) return;

      // Deduplicate the 39 placement records into their distinct provider scripts.
      var unique = [];
      var seen = new Set();

      config.sections.forEach(function (section) {
        if (!section || section.enabled !== true || typeof section.code !== 'string') return;
        var code = section.code.trim();
        if (!code) return;

        var scripts = extractScript(code);
        var source = scripts.map(function (script) {
          return script.getAttribute('src') || script.textContent || '';
        }).join('|');
        var key = source || code;

        if (!seen.has(key)) {
          seen.add(key);
          unique.push({ code: code, placement: section.placement || 'start' });
        }
      });

      if (!unique.length) return;

      // Rotate one unique Social Bar code per page load, without changing Admin sections.
      var storageKey = 'newRawWorldSocialBarRotation';
      var index = 0;
      try {
        index = Number(localStorage.getItem(storageKey) || 0);
        if (!Number.isFinite(index) || index < 0) index = 0;
        localStorage.setItem(storageKey, String((index + 1) % unique.length));
      } catch (error) {
        index = 0;
      }

      var selected = unique[index % unique.length];
      console.info('[Social Bar] Loading one enabled provider code:', index + 1, 'of', unique.length);
      appendProviderCode(selected.code);
    })
    .catch(function (error) {
      console.warn('[Social Bar] Configuration could not be loaded.', error);
    });
})();
