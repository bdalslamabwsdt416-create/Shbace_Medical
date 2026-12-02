/* SHBACE Medical · Palestine page host
 * The supplied standalone Palestine experience is loaded in a same-origin in-app frame.
 * The page remains part of the local/offline APK bundle; no external browser is opened.
 */
(function () {
  'use strict';
  var FRAME_ID = 'shbacePalestineOverlay';
  var open = false;
  var historyEntry = false;

  function ensureOverlay() {
    var overlay = document.getElementById(FRAME_ID);
    if (overlay) return overlay;
    var style = document.createElement('style');
    style.id = 'shbacePalestineHostStyles';
    style.textContent = [
      '#' + FRAME_ID + '{position:fixed;inset:0;z-index:100700;display:none;opacity:0;background:#07120e;transition:opacity .22s ease;overscroll-behavior:contain}',
      '#' + FRAME_ID + '.open{display:block;opacity:1}',
      '#' + FRAME_ID + ' iframe{display:block;width:100%;height:100%;height:100dvh;border:0;margin:0;padding:0;background:#07120e}',
      '@media(prefers-reduced-motion:reduce){#' + FRAME_ID + '{transition:none}}'
    ].join('');
    document.head.appendChild(style);
    overlay = document.createElement('div');
    overlay.id = FRAME_ID;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'فلسطين — الأرض المباركة');
    var frame = document.createElement('iframe');
    frame.title = 'فلسطين — الأرض المباركة';
    frame.setAttribute('loading', 'eager');
    frame.setAttribute('referrerpolicy', 'same-origin');
    frame.src = 'pages/palestine.html';
    overlay.appendChild(frame);
    document.body.appendChild(overlay);
    return overlay;
  }

  function closePalestine(fromPopState) {
    var overlay = document.getElementById(FRAME_ID);
    if (!overlay || !open) return;
    open = false;
    overlay.classList.remove('open');
    if (!fromPopState && historyEntry && window.history.state &&
        window.history.state.__shbacePalestine === true) {
      historyEntry = false;
      try { window.history.back(); } catch (e) {}
    } else {
      historyEntry = false;
    }
  }

  window.openPalestinePage = function () {
    var overlay = ensureOverlay();
    if (open) {
      try {
        var currentFrame = overlay.querySelector('iframe');
        if (currentFrame && currentFrame.contentWindow && currentFrame.contentWindow.PalPage) {
          currentFrame.contentWindow.PalPage.open();
        }
      } catch (e) {}
      return;
    }
    open = true;
    overlay.classList.add('open');
    try {
      window.history.pushState({ __shbacePalestine: true }, '', window.location.href);
      historyEntry = true;
    } catch (e) { historyEntry = false; }
    try {
      var frame = overlay.querySelector('iframe');
      if (frame && frame.contentWindow && frame.contentWindow.PalPage) frame.contentWindow.PalPage.open();
    } catch (e) {}
  };

  window.closePalestinePage = function () { closePalestine(false); };

  window.addEventListener('message', function (event) {
    if (event.origin !== window.location.origin) return;
    var overlay = document.getElementById(FRAME_ID);
    var frame = overlay && overlay.querySelector('iframe');
    if (!frame || event.source !== frame.contentWindow) return;
    if (event.data && event.data.type === 'shbace-palestine-close') closePalestine(false);
  });

  window.addEventListener('popstate', function () {
    if (open) closePalestine(true);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && open) closePalestine(false);
  });
})();
