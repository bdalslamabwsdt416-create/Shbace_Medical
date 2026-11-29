/* SHBACE ECG · mobile + theme fixes (v1).
   Idempotent DOM clean-up that runs after the ECG runtime is ready and keeps itself applied
   when the ECG modules re-render. No clinical content, waveform or colour logic is touched. */
const MARK = '__shbEcgFixesV1';
if (!window[MARK]) {
  window[MARK] = true;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const host = () => document.getElementById('shbEcgTemplateHost');
  const library = () => document.getElementById('shbEcgPersistentRoot');

  /* ---- 1. the "big picture" overview becomes a collapsible module like the others ---- */
  function buildPrimerModule(root) {
    const primer = $('.cell-ap-primer', root);
    if (!primer || primer.closest('.shb-primer-module')) return;
    const heading = $('#cell-ap-primer-heading', primer);
    const title = (heading && heading.textContent.trim()) || 'Overview';
    const details = document.createElement('details');
    details.className = 'cell-ap-module shb-primer-module';
    details.setAttribute('name', 'cell-ap-learning');
    const summary = document.createElement('summary');
    const kicker = document.createElement('span');
    kicker.textContent = 'START HERE';
    const strong = document.createElement('strong');
    strong.textContent = title;
    const em = document.createElement('em');
    em.textContent = 'Open';
    summary.append(kicker, strong, em);
    details.appendChild(summary);
    primer.parentNode.insertBefore(details, primer);
    details.appendChild(primer);
    /* the overview opens first; make sure the first lesson does not stay open beside it */
    const firstOpen = $('details.cell-ap-module[open]:not(.shb-primer-module)', root);
    if (firstOpen) firstOpen.removeAttribute('open');
  }

  /* ---- 2. links to outside references are removed from the study pages ---- */
  function stripExternalReferences(root) {
    $$('a[href^="http"]', root).forEach((a) => {
      if (a.closest('.rhythm-library-detail, .ecg-course-map')) return;
      const span = document.createElement('span');
      span.textContent = a.textContent;
      a.replaceWith(span);
    });
  }

  /* ---- 3. keep the pinned heart below the Back bar ---- */
  function syncStickyOffset() {
    const lib = library();
    if (!lib) return;
    const back = document.querySelector('.rs.shb-ecg-route > .backb');
    const h = back ? Math.ceil(back.getBoundingClientRect().height) + 6 : 52;
    lib.style.setProperty('--sx-top', h + 'px');
  }

  /* ---- 4. ECG paper full screen: lift it out of the phone frame so it can really fill the screen ---- */
  let paperHome = null;
  let paperPortal = null;
  function setupPaperPortal(root) {
    const card = $('.measurement-strip-card', root);
    if (!card || card.__shbPaperPortal) return;
    card.__shbPaperPortal = true;
    /* skip the Fullscreen API (it fails in the WebView and exits when the node moves);
       the CSS rotated-landscape mode already fills the screen */
    try { card.requestFullscreen = null; } catch (_) {}
    const move = () => {
      const active = card.classList.contains('measurement-paper-immersive');
      const portrait = window.matchMedia && window.matchMedia('(orientation: portrait)').matches;
      if (active && portrait && !card.classList.contains('measurement-paper-rotated-landscape')) {
        card.classList.add('measurement-paper-rotated-landscape');
      }
      if (active && !paperPortal) {
        paperHome = document.createComment('shb-paper-home');
        card.parentNode.insertBefore(paperHome, card);
        paperPortal = document.createElement('div');
        paperPortal.className = 'shb-ecg-root shb-paper-portal';
        document.body.appendChild(paperPortal);
        paperPortal.appendChild(card);
      } else if (!active && paperPortal) {
        if (paperHome && paperHome.parentNode) paperHome.parentNode.insertBefore(card, paperHome);
        if (paperHome) paperHome.remove();
        paperPortal.remove();
        paperPortal = null;
        paperHome = null;
      }
    };
    new MutationObserver(move).observe(card, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('orientationchange', () => setTimeout(move, 120));
    setupRotatedZoom(card);
  }

  /* ---- 4b. pinch / drag / +- zoom for the rotated full-screen paper.
     The built-in handlers pan in screen axes, which is wrong when the card is rotated 90deg,
     so while rotated we handle the gestures ourselves in the rotated frame. ---- */
  function setupRotatedZoom(card) {
    const viewport = $('.measurement-strip-scroll', card);
    const stage = $('.measurement-paper-zoom-stage', card);
    const actions = $('.measurement-paper-actions', card);
    if (!viewport || !stage) return;
    const MIN = 1, MAX = 6;
    let zoom = 1;
    let baseW = 0;
    let pinch = null;   // {dist, zoom}
    let pan = null;     // {x, y, left, top}
    let lastTap = 0;
    let bar = null;
    const rotated = () => card.classList.contains('measurement-paper-rotated-landscape');
    /* screen point -> position inside the rotated viewport */
    const local = (sx, sy) => {
      const r = viewport.getBoundingClientRect();
      return { x: sy - r.top, y: r.right - sx };
    };
    const label = () => { if (bar) bar.querySelector('[data-z-label]').textContent = Math.round(zoom * 100) + '%'; };
    function setZoom(next, sx, sy) {
      next = Math.min(MAX, Math.max(MIN, next));
      if (Math.abs(next - zoom) < 0.001) return;
      if (!baseW) baseW = stage.getBoundingClientRect().width / zoom || viewport.clientWidth;
      const a = (sx == null) ? { x: viewport.clientWidth / 2, y: viewport.clientHeight / 2 } : local(sx, sy);
      const cx = (viewport.scrollLeft + a.x) / zoom;
      const cy = (viewport.scrollTop + a.y) / zoom;
      zoom = next;
      if (zoom <= 1.001) { stage.style.removeProperty('width'); baseW = 0; viewport.classList.remove('shb-zoomed'); }
      else { stage.style.width = (baseW * zoom).toFixed(1) + 'px'; viewport.classList.add('shb-zoomed'); }
      viewport.scrollLeft = Math.max(0, cx * zoom - a.x);
      viewport.scrollTop = Math.max(0, cy * zoom - a.y);
      label();
    }
    const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const onCursor = (e) => e.target && e.target.closest && e.target.closest('.measurement-cursor');

    card.addEventListener('touchstart', (e) => {
      if (!rotated() || !viewport.contains(e.target) || onCursor(e)) return;
      e.stopPropagation();
      if (e.touches.length === 2) {
        pinch = { d: dist(e.touches), z: zoom };
        pan = null;
      } else if (e.touches.length === 1) {
        const t = e.touches[0];
        pan = { x: t.clientX, y: t.clientY, left: viewport.scrollLeft, top: viewport.scrollTop };
        const now = Date.now();
        if (now - lastTap < 280) { setZoom(zoom > 1.2 ? 1 : 2.5, t.clientX, t.clientY); pan = null; }
        lastTap = now;
      }
      if (e.cancelable) e.preventDefault();
    }, { capture: true, passive: false });

    card.addEventListener('touchmove', (e) => {
      if (!rotated() || !viewport.contains(e.target) || (!pinch && !pan)) return;
      e.stopPropagation();
      if (e.touches.length === 2 && pinch) {
        const cx = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const cy = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        setZoom(pinch.z * (dist(e.touches) / pinch.d), cx, cy);
      } else if (e.touches.length === 1 && pan) {
        const t = e.touches[0];
        viewport.scrollLeft = pan.left - (t.clientY - pan.y);   /* screen down  = local right */
        viewport.scrollTop = pan.top + (t.clientX - pan.x);     /* screen right = local up    */
      }
      if (e.cancelable) e.preventDefault();
    }, { capture: true, passive: false });

    const end = (e) => {
      if (!rotated()) return;
      if (e.touches.length < 2) pinch = null;
      if (e.touches.length === 1) {
        const t = e.touches[0];
        pan = { x: t.clientX, y: t.clientY, left: viewport.scrollLeft, top: viewport.scrollTop };
      } else if (e.touches.length === 0) pan = null;
    };
    card.addEventListener('touchend', end, { capture: true, passive: true });
    card.addEventListener('touchcancel', end, { capture: true, passive: true });

    /* visible − / + buttons while the paper is full screen */
    const sync = () => {
      const active = card.classList.contains('measurement-paper-immersive');
      if (active && !bar && actions) {
        bar = document.createElement('div');
        bar.className = 'shb-zoom-bar';
        bar.innerHTML = '<button type="button" data-z="out" aria-label="Zoom out">−</button>' +
          '<span data-z-label>100%</span><button type="button" data-z="in" aria-label="Zoom in">+</button>';
        bar.addEventListener('click', (e) => {
          const b = e.target.closest('[data-z]');
          if (!b) return;
          e.stopPropagation();
          setZoom(zoom * (b.dataset.z === 'in' ? 1.35 : 1 / 1.35));
        });
        actions.insertBefore(bar, actions.firstChild);
      } else if (!active) {
        if (bar) { bar.remove(); bar = null; }
        zoom = 1; baseW = 0; pinch = null; pan = null;
        stage.style.removeProperty('width');
        viewport.classList.remove('shb-zoomed');
      }
      label();
    };
    new MutationObserver(sync).observe(card, { attributes: true, attributeFilter: ['class'] });
  }

  /* ---- 5. theme switch / re-render: repaint the 3D canvases instead of freezing ---- */
  let resizeTimer = 0;
  function nudgeLayout() {
    cancelAnimationFrame(resizeTimer);
    resizeTimer = requestAnimationFrame(() => {
      syncStickyOffset();
      window.dispatchEvent(new Event('resize'));
      requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
    });
  }
  const phone = document.querySelector('.phone');
  if (phone) {
    new MutationObserver(() => { nudgeLayout(); setTimeout(nudgeLayout, 350); })
      .observe(phone, { attributes: true, attributeFilter: ['class'] });
  }
  window.addEventListener('shbace-ecg-rendered', nudgeLayout);

  /* ---- 6. on-screen keyboard: the bottom bar must not ride up and cover the content ---- */
  if (window.visualViewport) {
    const base = window.innerHeight;
    const check = () => {
      const open = window.visualViewport.height < base - 150;
      document.body.classList.toggle('shb-ecg-kbd-open', open);
    };
    window.visualViewport.addEventListener('resize', check);
  }

  /* ---- apply everything, and again whenever the ECG modules re-render ---- */
  function apply() {
    const h = host();
    if (!h) return;
    const root = $('#shbEcgOriginalRoot', h);
    if (!root) return;
    buildPrimerModule(root);
    stripExternalReferences(root);
    setupPaperPortal(root);
    syncStickyOffset();
  }
  let pending = 0;
  function schedule() {
    if (pending) return;
    pending = requestAnimationFrame(() => { pending = 0; apply(); });
  }
  const h0 = host();
  if (h0) new MutationObserver(schedule).observe(h0, { childList: true, subtree: true });
  window.addEventListener('resize', syncStickyOffset);
  apply();
}
export {};
