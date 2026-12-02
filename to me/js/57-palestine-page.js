/* Palestine page — local, offline-ready, no student-data dependencies. */
(function () {
  'use strict';
  if (window.__SHBACE_PALESTINE_PAGE_V1__) return;
  window.__SHBACE_PALESTINE_PAGE_V1__ = true;

  var HEART = window.SHB_DED_HEART || '/assets/img/dfebea1a8921.png';
  var raf = 0;
  var activeCanvas = null;
  var visibilityHandler = null;

  function stopFlag() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    activeCanvas = null;
    if (visibilityHandler) {
      document.removeEventListener('visibilitychange', visibilityHandler);
      visibilityHandler = null;
    }
  }

  function palestineView() {
    return appHeader('Palestine') + `
      <div class="rs shb-pal-page">
        <button type="button" class="shb-pal-back" onclick="window.PalPage.close()" aria-label="العودة إلى الصفحة الرئيسية">← العودة إلى الصفحة الرئيسية</button>
        <header class="shb-pal-hero" dir="ltr">
          <span class="ded-heartwrap shb-pal-heart" aria-hidden="true"><img class="ded-heart" src="${HEART}" alt="" width="400" height="563" decoding="sync"></span>
          <div class="shb-pal-heading" dir="rtl">
            <h1>فلسطين</h1>
            <p>الأرض المباركة</p>
          </div>
        </header>
        <div class="shb-pal-flag-scene" aria-label="علم فلسطين المتحرك">
          <canvas id="shbPalFlagCanvas" width="960" height="300"></canvas>
          <span class="shb-pal-flag-caption">PALESTINE · فلسطين</span>
        </div>
        <section class="shb-pal-intro">
          <p class="shb-pal-kicker">THE BLESSED LAND</p>
          <h2>أرضٌ لها في القلب مكان</h2>
          <p>فلسطين أرض التاريخ والرسالات، وموطن المدن العريقة والهوية الراسخة. وفي قلبها القدس الشريف، بما تحمله من مكانة دينية وتاريخية عظيمة، وتبقى حكاية الأرض وأهلها حاضرة في الذاكرة والوجدان.</p>
        </section>
        <h2 class="shb-pal-section-title">مدن فلسطينية عريقة</h2>
        <div class="shb-pal-city-grid">
          <article class="shb-pal-city"><b>القدس</b><span>المدينة المقدسة، وفيها المسجد الأقصى وقبة الصخرة</span></article>
          <article class="shb-pal-city"><b>غزة</b><span>مدينة ساحلية عريقة على شاطئ البحر الأبيض المتوسط</span></article>
          <article class="shb-pal-city"><b>الخليل</b><span>مدينة التاريخ والحرم الإبراهيمي</span></article>
          <article class="shb-pal-city"><b>نابلس</b><span>مدينة الجبل والبلدة القديمة</span></article>
          <article class="shb-pal-city"><b>بيت لحم</b><span>مدينة الميلاد وكنيسة المهد</span></article>
          <article class="shb-pal-city"><b>يافا</b><span>مدينة البحر والبيارات والذاكرة</span></article>
          <article class="shb-pal-city"><b>عكا</b><span>مدينة الأسوار والبحر والتاريخ</span></article>
          <article class="shb-pal-city"><b>جنين</b><span>مدينة شمال فلسطين وأرض الزيتون</span></article>
        </div>
        <p class="shb-pal-note">فلسطين ليست مجرد اسم على الخريطة؛ إنها تاريخٌ وهويةٌ وذاكرةٌ لا تغيب.</p>
      </div>`;
  }

  function drawFlag(canvas, time) {
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    var wave = function (x, y) {
      return Math.sin(x * .018 + time * .0015) * 12 +
             Math.sin(x * .009 - time * .0011) * 7 +
             Math.sin(y * .018 + x * .006 + time * .0017) * 4;
    };
    var colors = ['#111111', '#ffffff', '#007a3d'];
    for (var band = 0; band < 3; band++) {
      ctx.beginPath();
      var y0 = band * h / 3;
      for (var x = 0; x <= w; x += 8) {
        var yy = y0 + wave(x, y0);
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      for (var x2 = w; x2 >= 0; x2 -= 8) {
        ctx.lineTo(x2, y0 + h / 3 + wave(x2, y0 + h / 3));
      }
      ctx.closePath();
      ctx.fillStyle = colors[band];
      ctx.fill();
    }
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, wave(0, 0) - 3);
    for (var tx = 8; tx <= 230; tx += 8) ctx.lineTo(tx, h / 2 + wave(tx, h / 2));
    ctx.lineTo(0, h + wave(0, h) + 3);
    ctx.closePath();
    ctx.fillStyle = '#ce1126';
    ctx.fill();
    ctx.restore();
    var shade = ctx.createLinearGradient(0, 0, w, 0);
    shade.addColorStop(0, 'rgba(0,0,0,.16)');
    shade.addColorStop(.18, 'rgba(255,255,255,.08)');
    shade.addColorStop(.5, 'rgba(0,0,0,.04)');
    shade.addColorStop(.82, 'rgba(255,255,255,.1)');
    shade.addColorStop(1, 'rgba(0,0,0,.18)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, w, h);
  }

  function startFlag() {
    stopFlag();
    var canvas = document.getElementById('shbPalFlagCanvas');
    if (!canvas || appPage !== 'palestine') return;
    activeCanvas = canvas;
    function frame(now) {
      if (!activeCanvas || appPage !== 'palestine' || !activeCanvas.isConnected) {
        stopFlag();
        return;
      }
      drawFlag(activeCanvas, now || 0);
      raf = requestAnimationFrame(frame);
    }
    visibilityHandler = function () {
      if (document.hidden) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
      } else if (activeCanvas && !raf) {
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener('visibilitychange', visibilityHandler);
    if (!document.hidden) raf = requestAnimationFrame(frame);
  }

  var originalMenuView = menuView;
  menuView = function () {
    if (appPage === 'palestine') return palestineView();
    return originalMenuView.apply(this, arguments);
  };

  var originalRender = window.renderAppDemo;
  if (typeof originalRender === 'function' && !window.__SHBACE_PALESTINE_RENDER_HOOK__) {
    window.__SHBACE_PALESTINE_RENDER_HOOK__ = true;
    window.renderAppDemo = function () {
      stopFlag();
      var result = originalRender.apply(this, arguments);
      if (appPage === 'palestine') requestAnimationFrame(startFlag);
      return result;
    };
  }

  window.PalPage = {
    open: function () {
      try { if (typeof toggleDrawer === 'function') toggleDrawer(false); } catch (e) {}
      appPage = 'palestine';
      renderAppDemo();
      requestAnimationFrame(function () {
        var host = document.getElementById('phoneContent');
        if (host) host.scrollTop = 0;
        document.querySelectorAll('.app-scroll').forEach(function (node) { node.scrollTop = 0; });
      });
    },
    close: function () {
      stopFlag();
      appPage = 'subjects';
      renderAppDemo();
    }
  };
})();

// Keep this page isolated from the shared native bridge and all student-data stores.
