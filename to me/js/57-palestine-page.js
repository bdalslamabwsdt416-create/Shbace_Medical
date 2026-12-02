/* SHBACE Palestine page integration.
 * The original shbace-palestine-page-v4.html remains byte-for-byte unchanged.
 * This adapter mounts that complete standalone page in the app, wires its own
 * back action to the app route, and adds the existing SHBACE dedication heart.
 */
(function () {
  'use strict';
  if (window.__SHBACE_PALESTINE_PAGE_V2__) return;
  window.__SHBACE_PALESTINE_PAGE_V2__ = true;

  /* Keep the flag aligned with the app logo and let the SHBACE backdrop show
     softly through the original Palestine page instead of hiding it completely. */
  function installHostPresentation() {
    if (document.getElementById('shb-pal-host-presentation-v1')) return;
    var style = document.createElement('style');
    style.id = 'shb-pal-host-presentation-v1';
    style.textContent = [
      '.phone .drawer .dr-top2{display:flex!important;align-items:center!important;gap:12px!important;min-height:82px!important;padding:12px 38px 12px 22px!important;box-sizing:border-box!important}',
      '.phone .drawer .dr-top2 .pal-badge{position:relative!important;align-self:center!important;width:50px!important;height:50px!important;flex:0 0 50px!important;margin:0!important;transform:translateY(-6px)!important}',
      '@media(max-width:360px){.phone .drawer .dr-top2{gap:10px!important;padding-right:32px!important;padding-left:18px!important}.phone .drawer .dr-top2 .pal-badge{width:46px!important;height:46px!important;flex-basis:46px!important;transform:translateY(-5px)!important}}',
      '#phoneContent.shb-palestine-active,#phoneContent.shb-palestine-active>.screen,#phoneContent.shb-palestine-active>.screen>.shb-pal-embed,.shb-pal-embed iframe{background:transparent!important}'
    ].join('');
    document.head.appendChild(style);
  }
  installHostPresentation();

  var SOURCE_URL = 'palestine-source/shbace-palestine-page-v4.html?v=fd20199ff038';
  var HEART_URL = '/assets/img/dfebea1a8921.png';
  var activeFrame = null;
  var frameObserver = null;

  function pageMarkup() {
    return '<main class="shb-pal-embed" aria-label="صفحة فلسطين">' +
      '<iframe id="shbPalIframe" title="فلسطين – الأرض المباركة" ' +
      'src="' + SOURCE_URL + '" loading="eager" referrerpolicy="same-origin"></iframe>' +
      '</main>';
  }

  function disconnectFrameObserver() {
    if (frameObserver) {
      try { frameObserver.disconnect(); } catch (e) {}
      frameObserver = null;
    }
    activeFrame = null;
  }

  function returnToSubjects() {
    if (appPage !== 'palestine') return;
    disconnectFrameObserver();
    appPage = 'subjects';
    renderAppDemo();
  }

  function showFrameError(frame) {
    if (!frame || !frame.parentNode) return;
    var host = frame.parentNode;
    host.innerHTML =
      '<section class="shb-pal-frame-error" dir="rtl">' +
        '<h2>تعذّر فتح صفحة فلسطين</h2>' +
        '<p>لم يتم تحميل ملف الصفحة الأصلي. تأكد من الاتصال أو من اكتمال حفظ الملفات، ثم أعد المحاولة.</p>' +
        '<button type="button" onclick="window.PalPage&&window.PalPage.open()">إعادة المحاولة</button>' +
      '</section>';
  }

  function injectHeart(doc, win) {
    var hero = doc.querySelector('#palPage .hero');
    if (!hero || hero.querySelector('.shb-pal-title-row')) return !!hero;

    var title = hero.querySelector('h1');
    var subtitle = hero.querySelector('.sub');
    if (!title || !subtitle) return false;

    var row = doc.createElement('div');
    row.className = 'shb-pal-title-row';

    var copy = doc.createElement('div');
    copy.className = 'shb-pal-title-copy';
    hero.insertBefore(row, title);
    copy.appendChild(title);
    copy.appendChild(subtitle);

    var heartWrap = doc.createElement('span');
    heartWrap.className = 'ded-heartwrap';
    heartWrap.setAttribute('aria-hidden', 'true');

    var heart = doc.createElement('img');
    heart.className = 'ded-heart';
    heart.src = new URL(HEART_URL, win.location.href).href;
    heart.alt = '';
    heart.width = 400;
    heart.height = 563;
    heart.decoding = 'sync';
    heartWrap.appendChild(heart);

    row.appendChild(heartWrap);
    row.appendChild(copy);
    var style = doc.createElement('style');
    style.id = 'shb-pal-original-heart-integration';
    style.textContent =
      '.hero .shb-pal-title-row{display:flex;direction:ltr;align-items:center;justify-content:center;gap:clamp(9px,2.8vw,15px);width:100%;max-width:470px;margin:0 auto}' +
      '.hero .shb-pal-title-copy{direction:rtl;flex:1 1 auto;min-width:0;text-align:center}' +
      '.hero .shb-pal-title-copy h1{font-size:clamp(58px,19vw,84px);white-space:nowrap}' +
      '.hero .shb-pal-title-copy .sub{font-size:clamp(18px,5.8vw,24px);white-space:nowrap}' +
      '.hero .ded-heartwrap{position:relative;flex:none;width:clamp(60px,19vw,84px);display:grid;place-items:center;animation:heartFloat 5.5s ease-in-out infinite}' +
      '.hero .ded-heartwrap:before{content:"";position:absolute;inset:-26%;border-radius:50%;background:radial-gradient(circle,rgba(103,207,240,.28),rgba(54,140,255,.13) 45%,transparent 70%);animation:heartBreath 2.6s ease-in-out infinite}' +
      '.hero .ded-heart{position:relative;display:block;width:100%;height:auto;object-fit:contain;transform-origin:50% 55%;filter:drop-shadow(0 0 6px rgba(103,207,240,.4)) drop-shadow(0 0 16px rgba(54,140,255,.28));animation:heartBeat 1.5s ease-in-out infinite}' +
      '@keyframes heartBeat{0%,100%{transform:scale(1)}14%{transform:scale(1.1)}28%{transform:scale(1)}42%{transform:scale(1.07)}56%{transform:scale(1)}}' +
      '@keyframes heartBreath{0%,100%{opacity:.45;transform:scale(.94)}50%{opacity:.8;transform:scale(1.06)}}' +
      '@keyframes heartFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}' +
      '@media(prefers-reduced-motion:reduce){.hero .ded-heart,.hero .ded-heartwrap,.hero .ded-heartwrap:before{animation:none!important}}' +
      'html,body{background:transparent!important;background-color:transparent!important}' +
      'body{min-height:100%}' +
      '#palPage{background:radial-gradient(90% 40% at 50% 0,rgba(206,17,38,.24),transparent 70%),radial-gradient(90% 40% at 50% 100%,rgba(0,122,61,.28),transparent 70%),linear-gradient(rgba(7,18,14,.68),rgba(14,35,27,.72) 50%,rgba(7,18,14,.68))!important}';
    doc.head.appendChild(style);
    return true;
  }

  function initialiseFrame(frame) {
    if (!frame || activeFrame === frame && frame.dataset.shbInitialised === '1') return;
    if (appPage !== 'palestine' || document.getElementById('shbPalIframe') !== frame) return;

    var child;
    var doc;
    try {
      child = frame.contentWindow;
      doc = frame.contentDocument;
    } catch (e) {
      showFrameError(frame);
      return;
    }

    var page = doc && doc.getElementById('palPage');
    if (!child || !doc || !page || !child.PalPage || typeof child.PalPage.open !== 'function') {
      showFrameError(frame);
      return;
    }

    activeFrame = frame;
    frame.dataset.shbInitialised = '1';

    /* Keep the original HTML demo toolbar in the source, but hide it in-app.
       Its original circular badge has already been ported, unchanged, to the app drawer. */
    var sourceEntry = doc.getElementById('palOpen');
    if (sourceEntry && sourceEntry.parentElement) {
      sourceEntry.parentElement.classList.add('shb-pal-original-entry');
      var entryStyle = doc.createElement('style');
      entryStyle.id = 'shb-pal-hide-source-demo-entry';
      entryStyle.textContent = '.shb-pal-original-entry{display:none!important}';
      doc.head.appendChild(entryStyle);
    }

    if (!injectHeart(doc, child)) {
      showFrameError(frame);
      return;
    }

    /* The original page's own back button now returns to the SHBACE page route. */
    var back = doc.getElementById('palBack');
    if (back) {
      back.addEventListener('click', function (event) {
        event.preventDefault();
        event.stopPropagation();
        if (event.stopImmediatePropagation) event.stopImmediatePropagation();
        returnToSubjects();
      }, true);
    }

    /* Also catch the original page closing through its own history/popstate flow. */
    var Observer = child.MutationObserver;
    if (Observer) {
      frameObserver = new Observer(function () {
        if (!page.classList.contains('open')) returnToSubjects();
      });
      frameObserver.observe(page, { attributes: true, attributeFilter: ['class'] });
    }

    try {
      child.PalPage.open();
    } catch (e) {
      showFrameError(frame);
    }
  }

  function attachCurrentFrame() {
    if (appPage !== 'palestine') return;
    var frame = document.getElementById('shbPalIframe');
    if (!frame) return;

    if (frame.dataset.shbLoadBound !== '1') {
      frame.dataset.shbLoadBound = '1';
      frame.addEventListener('load', function () { initialiseFrame(frame); });
      frame.addEventListener('error', function () { showFrameError(frame); });
    }

    /* Covers a frame restored from cache before the load listener is attached. */
    try {
      if (frame.contentDocument && frame.contentDocument.readyState === 'complete' &&
          frame.contentWindow && frame.contentWindow.PalPage) {
        initialiseFrame(frame);
      }
    } catch (e) {
      showFrameError(frame);
    }
  }

  var originalMenuView = menuView;
  menuView = function () {
    if (appPage === 'palestine') return pageMarkup();
    return originalMenuView.apply(this, arguments);
  };

  var originalRenderApp = window.renderAppDemo;
  if (typeof originalRenderApp === 'function' && !window.__SHBACE_PALESTINE_RENDER_HOOK_V2__) {
    window.__SHBACE_PALESTINE_RENDER_HOOK_V2__ = true;
    window.renderAppDemo = function () {
      if (appPage !== 'palestine') disconnectFrameObserver();
      var result = originalRenderApp.apply(this, arguments);
      var host = document.getElementById('phoneContent');
      if (host && appPage === 'palestine') {
        host.classList.add('shb-palestine-active');
        requestAnimationFrame(attachCurrentFrame);
      } else if (host) {
        host.classList.remove('shb-palestine-active');
      }
      return result;
    };
  }

  window.PalPage = {
    open: function () {
      try { if (typeof toggleDrawer === 'function') toggleDrawer(false); } catch (e) {}
      if (appPage !== 'palestine') {
        appPage = 'palestine';
        renderAppDemo();
      } else {
        requestAnimationFrame(attachCurrentFrame);
      }
    },
    close: returnToSubjects
  };
})();
