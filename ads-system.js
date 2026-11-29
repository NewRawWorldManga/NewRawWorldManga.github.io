/* NewRawWorldManga first-party promotion slots.
 * Uses only internal site links; stored third-party snippets are not executed.
 * Admin's 39 saved records remain untouched.
 */
(function () {
  'use strict';
  if (window.__nrmFirstPartyPromos) return;
  window.__nrmFirstPartyPromos = true;

  var style = document.createElement('style');
  style.textContent = [
    '.nrm-promo{max-width:900px;margin:24px auto;padding:18px 20px;border:1px solid #30415b;border-radius:13px;background:linear-gradient(120deg,#101d30,#171321);text-align:center;color:#f4f6fb;font:inherit;box-sizing:border-box}',
    '.nrm-promo small{display:block;color:#9fc2ff;font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;margin-bottom:7px}',
    '.nrm-promo strong{display:block;font-size:18px;margin-bottom:6px}',
    '.nrm-promo p{margin:0 0 12px;color:#b9c5d8;font-size:14px}',
    '.nrm-promo a{display:inline-block;padding:9px 16px;border-radius:8px;background:#263f66;color:#fff;text-decoration:none;font-weight:750}',
    '.nrm-promo a:hover{background:#34588d}',
    '.nrm-promo--between{margin:20px auto}'
  ].join('');
  document.head.appendChild(style);

  function promo(label) {
    var el = document.createElement('aside');
    el.className = 'nrm-promo' + (label === 'More chapters' ? ' nrm-promo--between' : '');
    el.setAttribute('aria-label', 'Manga site promotion');
    el.innerHTML = '<small>NewRawWorldManga</small><strong>Explore More Manga</strong><p>Discover more chapters and latest releases.</p><a href="/latest-chapters.html">Browse Latest Chapters</a>';
    return el;
  }

  function placeChapterPromos() {
    var reader = document.getElementById('reader');
    if (!reader || reader.dataset.nrmPromos === '1') return false;
    var images = Array.prototype.slice.call(reader.querySelectorAll('img.page'));
    if (!images.length) return false;
    reader.dataset.nrmPromos = '1';

    // One promotion before the chapter pages.
    images[0].parentNode.insertBefore(promo('Start'), images[0]);

    // A maximum of four evenly-spaced promotions between long chapter image sets.
    var middleCount = Math.min(4, Math.floor((images.length - 1) / 8));
    for (var i = middleCount; i >= 1; i--) {
      var index = Math.min(images.length - 1, Math.floor(images.length * i / (middleCount + 1)));
      if (index > 0 && images[index].parentNode) {
        images[index].parentNode.insertBefore(promo('More chapters'), images[index]);
      }
    }

    // One promotion after the final chapter image.
    var last = images[images.length - 1];
    if (last.parentNode) last.parentNode.insertBefore(promo('End'), last.nextSibling);
    return true;
  }

  function init() {
    if (/^\/admin(?:\/|$)/.test(location.pathname)) return;
    if (document.getElementById('reader')) {
      if (!placeChapterPromos()) {
        var reader = document.getElementById('reader');
        if (reader && window.MutationObserver) {
          var observer = new MutationObserver(function () {
            if (placeChapterPromos()) observer.disconnect();
          });
          observer.observe(reader, { childList: true, subtree: true });
        }
      }
    } else {
      var main = document.querySelector('main, #app');
      if (main && !document.querySelector('.nrm-promo')) {
        main.appendChild(promo('Home'));
      }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();