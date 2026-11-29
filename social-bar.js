/* NewRawWorldManga safe social share bar.
 * Replaces unknown third-party social-bar loaders with transparent share actions.
 */
(() => {
  'use strict';
  if (window.__NRM_SOCIAL_BAR__) return;
  window.__NRM_SOCIAL_BAR__ = true;
  const style = document.createElement('style');
  style.id = 'nrm-social-bar-style';
  style.textContent = `
    #nrm-social-bar{position:fixed;z-index:9998;left:50%;bottom:14px;transform:translateX(-50%);display:flex;align-items:center;gap:7px;max-width:calc(100vw - 20px);padding:9px 11px;border:1px solid #34445e;border-radius:16px;background:rgba(10,15,25,.96);box-shadow:0 8px 30px #0008;color:#f4f7ff;font:600 12px/1.2 system-ui,sans-serif;backdrop-filter:blur(12px)}
    #nrm-social-bar .nrm-label{color:#a9bddc;padding:0 5px;white-space:nowrap}
    #nrm-social-bar a,#nrm-social-bar button{display:inline-flex;align-items:center;justify-content:center;min-height:34px;padding:0 11px;border:1px solid #34445e;border-radius:10px;background:#17243a;color:#fff;text-decoration:none;font:600 12px system-ui,sans-serif;white-space:nowrap;cursor:pointer}
    #nrm-social-bar a:hover,#nrm-social-bar button:hover{background:#243b5d}
    #nrm-social-bar .nrm-close{min-width:30px;padding:0;background:transparent;color:#a9bddc}
    @media(max-width:520px){#nrm-social-bar{gap:5px;padding:7px 8px;bottom:8px}#nrm-social-bar .nrm-label{display:none}#nrm-social-bar a,#nrm-social-bar button{min-height:32px;padding:0 8px;font-size:11px}}
  `;
  document.head.appendChild(style);
  const bar = document.createElement('nav');
  bar.id = 'nrm-social-bar';
  bar.setAttribute('aria-label','Share this manga page');
  const pageUrl = encodeURIComponent(location.href);
  const pageTitle = encodeURIComponent(document.title || 'NewRawWorldManga');
  const makeLink = (label, url) => {
    const a = document.createElement('a');
    a.textContent = label; a.href = url; a.target = '_blank';
    a.rel = 'noopener noreferrer'; a.setAttribute('aria-label','Share on ' + label);
    return a;
  };
  const label = document.createElement('span');
  label.className = 'nrm-label'; label.textContent = 'Share page';
  bar.appendChild(label);
  bar.appendChild(makeLink('WhatsApp','https://wa.me/?text='+pageTitle+'%20'+pageUrl));
  bar.appendChild(makeLink('Telegram','https://t.me/share/url?url='+pageUrl+'&text='+pageTitle));
  bar.appendChild(makeLink('Facebook','https://www.facebook.com/sharer/sharer.php?u='+pageUrl));
  const copy = document.createElement('button');
  copy.type='button'; copy.textContent='Copy link';
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(location.href); copy.textContent='Copied'; }
    catch (_) { copy.textContent='Copy unavailable'; }
    setTimeout(()=>{copy.textContent='Copy link'},1800);
  });
  bar.appendChild(copy);
  const close = document.createElement('button');
  close.type='button'; close.className='nrm-close'; close.textContent='×';
  close.setAttribute('aria-label','Close share bar');
  close.addEventListener('click',()=>bar.remove());
  bar.appendChild(close);
  const mount=()=>{if(!document.getElementById('nrm-social-bar'))document.body.appendChild(bar)};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();