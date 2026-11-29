/* NewRawWorldManga — Adsterra Social Bar loader.
 * Social Bar is a page-level format, not an inline banner placement.
 * Adsterra recommends one Social Bar code per page; its manager controls frequency.
 */
(function () {
  'use strict';

  if (window.__newRawWorldSocialBarLoaded || /^\/admin(?:\/|$)/.test(location.pathname)) return;
  window.__newRawWorldSocialBarLoaded = true;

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

      // Only the first enabled Social Bar code is executed once on this page.
      scripts.forEach(function (oldScript) {
        var script = document.createElement('script');
        Array.from(oldScript.attributes).forEach(function (attribute) {
          script.setAttribute(attribute.name, attribute.value);
        });
        script.text = oldScript.textContent || '';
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

      // Social Bar must not be repeated in start/middle/end slots.
      // Pick the first enabled non-empty code; change its order/enabled flag in Admin to switch units.
      var selected = config.sections.find(function (section) {
        return section && section.enabled === true &&
          typeof section.code === 'string' && section.code.trim();
      });

      if (selected) appendProviderCode(selected.code);
    })
    .catch(function (error) {
      console.warn('[Social Bar] Configuration could not be loaded.', error);
    });
})();
