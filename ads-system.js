/* NewRawWorldManga ads: honor every enabled section and its saved placement. */
(function () {
  'use strict';
  if (window.__newRawWorldAdsLoaded || /^\/admin(?:\/|$)/.test(location.pathname)) return;
  window.__newRawWorldAdsLoaded = true;

  let config;
  let sections = [];
  let installed = false;

  function loadConfig() {
    return fetch('/data/ads-config.json?v=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (data) {
        config = data;
        if (config.providerScriptsEnabled !== true) return;
        sections = Array.isArray(config.sections)
          ? config.sections.filter(function (s) {
              return s && s.enabled === true && typeof s.code === 'string' && s.code.trim();
            })
          : [];
        if (!sections.length) return;
        observeAndInstall();
      })
      .catch(function (e) { console.warn('[Ads] Configuration could not be loaded.', e); });
  }

  function slotId(section, index) {
    return String(section.id || ('section-' + index)).replace(/[^a-zA-Z0-9_-]/g, '-');
  }

  function makeSlot(section, index) {
    var slot = document.createElement('aside');
    slot.className = 'newraw-ad-slot';
    slot.dataset.newrawAd = slotId(section, index);
    slot.setAttribute('aria-label', 'Advertisement');
    slot.style.cssText = 'box-sizing:border-box;width:100%;min-height:90px;margin:22px auto;padding:14px 0;display:flex;justify-content:center;align-items:center;clear:both;overflow:visible;position:relative;z-index:1;';
    var label = document.createElement('span');
    label.textContent = 'Advertisement';
    label.style.cssText = 'position:absolute;top:0;left:4px;font:10px/1.2 Arial,sans-serif;color:#999;';
    var content = document.createElement('div');
    content.className = 'newraw-ad-content';
    content.style.cssText = 'width:100%;min-height:90px;display:flex;justify-content:center;align-items:center;overflow:visible;';
    var template = document.createElement('template');
    template.innerHTML = section.code;
    content.appendChild(template.content.cloneNode(true));
    slot.append(label, content);
    return slot;
  }

  // Execute provider snippets in insertion order. Repeated zone snippets are
  // kept as separate executions; serial loading avoids racing identical zone
  // scripts against one another during the initial page render.
  var providerScriptQueue = Promise.resolve();

  function activateScripts(scope) {
    Array.from(scope.querySelectorAll('script')).forEach(function (oldScript) {
      providerScriptQueue = providerScriptQueue.then(function () {
        return new Promise(function (resolve) {
          var script = document.createElement('script');
          var finished = false;
          var timer = null;
          function finish() {
            if (finished) return;
            finished = true;
            if (timer) clearTimeout(timer);
            resolve();
          }
          Array.from(oldScript.attributes).forEach(function (a) { script.setAttribute(a.name, a.value); });
          script.text = oldScript.textContent || '';
          if (script.src) {
            // Do not set async=true: preserve the queue order for repeated codes.
            script.async = false;
            script.onload = finish;
            script.onerror = function () {
              console.warn('[Ads] Provider script failed:', script.src);
              finish();
            };
            // A failed or stalled provider must not block the remaining placements.
            timer = setTimeout(finish, 12000);
          }
          oldScript.replaceWith(script);
          if (!script.src) finish();
        });
      });
    });
  }

  function addGroup(parent, before, entries) {
    if (!entries.length) return;
    var fragment = document.createDocumentFragment();
    entries.forEach(function (entry) { fragment.appendChild(makeSlot(entry.section, entry.index)); });
    parent.insertBefore(fragment, before || null);
    // Run third-party code only after every slot has a real position in the document.
    entries.forEach(function (entry) {
      var slot = document.querySelector('[data-newraw-ad="' + slotId(entry.section, entry.index) + '"]');
      if (slot) activateScripts(slot);
    });
  }

  function alreadyPlaced(index) {
    return !!document.querySelector('[data-newraw-ad="' + slotId(sections[index], index) + '"]');
  }

  function installReader() {
    var root = document.querySelector('#reader.reader, #reader');
    if (!root) return false;
    var images = Array.from(root.querySelectorAll('img.page, img')).filter(function (img) {
      return img.isConnected;
    });
    // The chapter is rendered asynchronously; wait for its actual manga image nodes.
    if (!images.length) return false;

    var start = [], end = [], auto = [], between = [];
    sections.forEach(function (section, index) {
      if (alreadyPlaced(index)) return;
      var placement = String(section.placement || 'auto').toLowerCase();
      var entry = { section: section, index: index };
      if (placement === 'start') start.push(entry);
      else if (placement === 'end') end.push(entry);
      else if (placement === 'between') between.push(entry);
      else auto.push(entry);
    });

    addGroup(root, root.firstChild, start);

    // "After image number" is respected. If several sections share a number,
    // they remain together at that exact image instead of being moved to page top.
    var anchors = new Map();
    function queueAfter(image, entry) {
      if (!anchors.has(image)) anchors.set(image, []);
      anchors.get(image).push(entry);
    }
    between.forEach(function (entry) {
      var n = Math.max(1, parseInt(entry.section.between, 10) || 5);
      queueAfter(images[Math.min(images.length - 1, n - 1)], entry);
    });

    // Automatic sections are spread across the full chapter, not stacked at its start.
    auto.forEach(function (entry, i) {
      var imageIndex = Math.min(images.length - 1,
        Math.floor(((i + 1) * images.length) / (auto.length + 1)));
      queueAfter(images[imageIndex], entry);
    });

    images.forEach(function (image) {
      var entries = anchors.get(image) || [];
      if (entries.length) addGroup(image.parentNode, image.nextSibling, entries);
    });
    addGroup(root, null, end);
    return true;
  }

  function installOtherPages() {
    if (document.querySelector('#reader.reader, #reader')) return false;
    var main = document.querySelector('main, #app, article');
    if (!main || !main.children.length) return false;

    var candidates = Array.from(main.querySelectorAll(
      ':scope > section, :scope > article, :scope .home-grid, :scope .home-list, :scope .section, :scope .post'
    ));
    candidates = candidates.filter(function (el) {
      return !el.closest('.newraw-ad-slot') && el.children.length;
    });
    if (!candidates.length) candidates = Array.from(main.children).filter(function (el) {
      return !el.classList.contains('newraw-ad-slot');
    });
    if (!candidates.length) return false;

    var start = [], end = [], middle = [];
    sections.forEach(function (section, index) {
      if (alreadyPlaced(index)) return;
      var p = String(section.placement || 'auto').toLowerCase();
      var entry = { section: section, index: index };
      if (p === 'start') start.push(entry);
      else if (p === 'end') end.push(entry);
      else middle.push(entry);
    });
    addGroup(main, main.firstChild, start);
    middle.forEach(function (entry, i) {
      var targetIndex = Math.min(candidates.length - 1,
        Math.floor(((i + 1) * candidates.length) / (middle.length + 1)));
      var target = candidates[targetIndex];
      addGroup(target.parentNode, target.nextSibling, [entry]);
    });
    addGroup(main, null, end);
    return true;
  }

  function install() {
    if (!sections.length) return;
    if (document.querySelector('#reader.reader, #reader')) installed = installReader() || installed;
    else installed = installOtherPages() || installed;
  }

  function observeAndInstall() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', install, { once: true });
    } else install();
    var observer = new MutationObserver(function () { install(); });
    observer.observe(document.documentElement, { childList: true, subtree: true });
    var tries = 0;
    var retry = setInterval(function () {
      install();
      if (++tries >= 90) clearInterval(retry);
    }, 500);
  }

  loadConfig();
})();
