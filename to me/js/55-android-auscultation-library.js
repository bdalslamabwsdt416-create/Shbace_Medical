/* Android-only Auscultation Library: independent Heart and Lung packs. */
/* Release correction authorization: [republish-android-v1.3.12] */
(function () {
  'use strict';
  function isNativeAndroid() {
    try {
      var bridge = window.ShbaceNative;
      if (!bridge || typeof bridge.getAuscultationPackState !== 'function' ||
          typeof bridge.startAuscultationPackDownload !== 'function') return false;
      var c = window.Capacitor;
      if (c && typeof c.getPlatform === 'function') {
        var platform = c.getPlatform();
        if (platform && platform !== 'android' && platform !== 'web') return false;
      }
      /* The injected Shbace bridge is the native-host signal when Capacitor's
         JavaScript platform registry is not ready yet. */
      return true;
    } catch (_) { return false; }
  }
  if (!isNativeAndroid() || window.__SHBACE_AUSCULTATION_LIBRARY__) return;

  var ROUTES = { heart:'auscultationheart', lung:'auscultationlung' };
  var TITLES = { heart:'Heart Auscultation', lung:'Lung Auscultation' };
  var lastPackState = { heart:null, lung:null };
  var lastPackPhase = { heart:'', lung:'' };
  var lastPackError = { heart:'', lung:'' };

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
    });
  }
  function packState(system) {
    try {
      var value = window.ShbaceNative.getAuscultationPackState(system);
      return value ? JSON.parse(value) : { installed:false, downloading:false };
    } catch (error) {
      return { installed:false, downloading:false, error:String(error && error.message || error) };
    }
  }
  function notify(message) {
    try {
      if (typeof window.toast === 'function') window.toast(message);
      else if (typeof window.showToast === 'function') window.showToast(message);
    } catch (_) {}
  }
  function pageFacts(system) {
    return system === 'heart'
      ? {
          heading:'Heart Auscultation',
          description:'Recognize heart sounds with guided 3D listening points.',
          size:'24.0 MB',
          totalBytes:25157061,
          button:'Download heart library'
        }
      : {
          heading:'Lung Auscultation',
          description:'Explore breath sounds through clear 3D chest views.',
          size:'28.6 MB',
          totalBytes:29946446,
          button:'Download lung library'
        };
  }
  function packVisualIcon(system) {
    if (system === 'lung') {
      return '<svg viewBox="0 0 120 120" role="img" aria-label="Anatomical lungs">' +
        '<defs><linearGradient id="shbLungFill" x1="24" y1="32" x2="98" y2="96" gradientUnits="userSpaceOnUse"><stop stop-color="#70dcf1"/><stop offset="1" stop-color="#348de3"/></linearGradient></defs>' +
        '<path d="M58 22v35m4-35v35M59 44 43 59m18-15 16 15" fill="none" stroke="#b9edff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M52 44c-8-8-17-6-23 5-7 13-11 31-6 39 5 8 18 9 28 1 6-5 8-13 8-23V55c0-5-2-8-7-11Z" fill="url(#shbLungFill)" fill-opacity=".86" stroke="#a8eaff" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<path d="M68 44c8-8 17-6 23 5 7 13 11 31 6 39-5 8-18 9-28 1-6-5-8-13-8-23V55c0-5 2-8 7-11Z" fill="url(#shbLungFill)" fill-opacity=".72" stroke="#a8eaff" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<path d="M44 57 37 70m39-13 7 13M50 67l-5 13m25-13 5 13" fill="none" stroke="#d5f5ff" stroke-opacity=".85" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M58 21c0-4 3-7 7-7h1" fill="none" stroke="#b9edff" stroke-width="3" stroke-linecap="round"/></svg>';
    }
    return '<svg viewBox="0 0 120 120" role="img" aria-label="Heart sound waves">' +
      '<defs><linearGradient id="shbHeartSoundFill" x1="24" y1="25" x2="91" y2="96" gradientUnits="userSpaceOnUse"><stop stop-color="#ff9ead"/><stop offset="1" stop-color="#d94c7b"/></linearGradient></defs>' +
      '<path d="M57 91S24 70 24 47c0-13 9-22 21-22 7 0 12 4 14 10 3-6 8-10 15-10 12 0 21 9 21 22 0 23-38 44-38 44Z" fill="url(#shbHeartSoundFill)" fill-opacity=".92" stroke="#ffd2dd" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M20 59h15l7-12 8 25 8-16h8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M83 39c7 5 11 11 11 19s-4 14-11 19m7-43c10 7 16 14 16 24s-6 17-16 24" fill="none" stroke="#a9eeff" stroke-width="2.6" stroke-linecap="round"/></svg>';
  }
  function formatPackMB(value) {
    return (Math.max(0, Number(value) || 0) / 1048576).toFixed(1);
  }
  function renderPackPage(system) {
    var state = packState(system);
    lastPackState[system] = state;
    var facts = pageFacts(system);
    var head = typeof window.appHeader === 'function' ? window.appHeader(TITLES[system]) : '';
    var body;
    if (state.installed) {
      body = '<div class="shb-ausc-integrated" data-shb-ausc-host data-system="' + system +
        '" aria-label="' + esc(TITLES[system]) + '"></div>';
    } else {
      var progress = Number(state.downloadedBytes || 0);
      var total = Number(state.totalBytes || state.packageBytes || facts.totalBytes);
      var pct = total > 0 ? Math.max(0, Math.min(100, Math.round(progress / total * 100))) : 0;
      var verifying = !!state.downloading && (lastPackPhase[system] === 'verifying' || pct >= 100);
      var failed = !state.downloading && !!(state.error || lastPackError[system]);
      var status = state.downloading
        ? (verifying ? 'Verifying library…' : 'Downloading library…')
        : failed
          ? 'Download failed. Check your connection and try again.'
          : 'Ready to download';
      body = '<section class="shb-ausc-pack-gate' + (state.downloading ? ' is-downloading' : '') + (failed ? ' is-error' : '') + '">' +
        '<div class="shb-ausc-hero' + (state.downloading ? ' is-downloading' : '') + '">' +
          '<div class="shb-ausc-gate-icon ' + system + '">' + packVisualIcon(system) + '</div>' +
          '<div class="shb-ausc-progress-ring" role="progressbar" aria-label="Download progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '" style="--progress:' + pct + '"' + (state.downloading ? '' : ' hidden') + '><span>' + pct + '%</span></div>' +
        '</div>' +
        '<h1>' + facts.heading + '</h1><p class="shb-ausc-pack-description">' + facts.description + '</p>' +
        '<span class="shb-ausc-size-pill">' + facts.size + '</span>' +
        '<p class="shb-ausc-pack-status' + (failed ? ' is-error' : '') + '" role="status">' + status + '</p>' +
        '<small class="shb-ausc-pack-bytes"' + (state.downloading ? '' : ' hidden') + '>' +
          formatPackMB(progress) + ' MB / ' + formatPackMB(total) + ' MB</small>' +
        '<button type="button" class="shb-ausc-primary" data-shb-pack-download="' + system + '" ' +
          (state.downloading ? 'disabled' : '') + '>' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 18v3h16v-3"/></svg>' +
          '<span>' + (state.downloading ? (verifying ? 'Verifying…' : 'Downloading…') : failed ? 'Retry download' : facts.button) + '</span></button>' +
      '</section>';
    }
    return head + '<div class="shb-ausc-pack-page' + (state.installed ? ' is-library' : '') + '">' + body + '</div>';
  }
  function currentPage() {
    try { return typeof appPage === 'string' ? appPage : ''; }
    catch (_) { return typeof window.appPage === 'string' ? window.appPage : ''; }
  }
  function setCurrentPage(route) {
    try { appPage = route; }
    catch (_) { window.appPage = route; }
  }
  function refreshPackPage(system) {
    if (currentPage() === ROUTES[system] && typeof window.renderAppDemo === 'function') {
      window.renderAppDemo();
    }
    refreshDrawerButtons();
  }
  function refreshDrawerButton(system) {
    var button = document.querySelector('[data-shb-ausc-download="' + system + '"]');
    if (!button) return;
    var state = packState(system);
    lastPackState[system] = state;
    button.disabled = !!state.downloading || !!state.installed;
    button.setAttribute('aria-label', state.installed ? TITLES[system] + ' downloaded' :
      state.downloading ? 'Downloading ' + TITLES[system] : 'Download ' + TITLES[system]);
    button.title = state.installed ? 'Downloaded' :
      state.downloading ? 'Downloading…' : 'Download ' + TITLES[system];
    button.innerHTML = state.installed
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>'
      : state.downloading
        ? '<span class="shb-ausc-download-spinner" aria-hidden="true"></span>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 18v3h16v-3"/></svg>';
    button.classList.toggle('is-installed', !!state.installed);
    button.classList.toggle('is-downloading', !!state.downloading);
  }
  function refreshDrawerButtons() {
    refreshDrawerButton('heart');
    refreshDrawerButton('lung');
  }
  function drawerAuscultationMarkup() {
    return '<section class="shb-ausc-menu" data-shb-auscultation-menu="1">' +
      '<button type="button" class="shb-ausc-parent" data-shb-ausc-toggle aria-expanded="false" aria-controls="shbAuscultationSubmenu">' +
        '<span class="shb-ausc-parent-main"><svg class="shb-ausc-parent-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21V9"/><path d="M12 12c-1.8-4.8-6.8-6.1-8.4-2.3-1.6 3.8 1.3 8.1 5.3 8.1 1.8 0 3.1-1.1 3.1-2.9"/><path d="M12 12c1.8-4.8 6.8-6.1 8.4-2.3 1.6 3.8-1.3 8.1-5.3 8.1-1.8 0-3.1-1.1-3.1-2.9"/></svg><span>Auscultation Library</span></span>' +
        '<svg class="shb-ausc-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>' +
      '</button>' +
      '<div class="shb-ausc-children" id="shbAuscultationSubmenu" role="list" hidden>' +
        '<div class="shb-ausc-child" data-system="heart" role="listitem"><button type="button" class="shb-ausc-child-open" data-shb-ausc-open="heart"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 8.8c0 5.1-8.8 11-8.8 11s-8.8-5.9-8.8-11A4.8 4.8 0 0 1 12 6.1a4.8 4.8 0 0 1 8.8 2.7Z"/><path d="M3.5 12h4l2-4 3.1 8 2.1-4h5.8"/></svg><span>Heart Auscultation</span><svg class="shb-ausc-child-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button></div>' +
        '<div class="shb-ausc-child" data-system="lung" role="listitem"><button type="button" class="shb-ausc-child-open" data-shb-ausc-open="lung"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v8"/><path d="M10 8c-1.8 0-3.1 1.4-4.2 4.2C4.5 15.6 3.5 18 3.5 20c0 1.2 1 1.7 2.2 1.7 3.7 0 6.3-2.7 6.3-6.4V9.8C12 8.6 11.2 8 10 8Z"/><path d="M14 8c1.8 0 3.1 1.4 4.2 4.2 1.3 3.4 2.3 5.8 2.3 7.8 0 1.2-1 1.7-2.2 1.7-3.7 0-6.3-2.7-6.3-6.4V9.8C12 8.6 12.8 8 14 8Z"/><path d="M12 11c-1.2 1.4-2.4 2.1-3.7 2.1M12 11c1.2 1.4 2.4 2.1 3.7 2.1"/></svg><span>Lung Auscultation</span><svg class="shb-ausc-child-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button></div>' +
      '</div></section>';
  }
  function installDrawerAuscultationStyles() {
    if (document.getElementById('shb-auscultation-drawer-styles')) return;
    var style = document.createElement('style');
    style.id = 'shb-auscultation-drawer-styles';
    style.textContent = [
      '.phone .shb-ausc-menu{margin:9px 0 4px;padding:0 2px}',
      '.phone .shb-ausc-parent{box-sizing:border-box;width:100%;min-height:48px;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 12px;border:1px solid rgba(56,189,248,.28);border-radius:14px;background:linear-gradient(110deg,rgba(47,139,255,.16),rgba(56,189,248,.07));color:#e7f4ff;text-align:left;font-family:inherit;font-size:14px;font-weight:700;line-height:1.3;cursor:pointer}',
      '.phone .shb-ausc-parent-main{display:flex;align-items:center;gap:11px;min-width:0}',
      '.phone .shb-ausc-parent-icon{width:21px;height:21px;flex:none;color:#62c6ff}',
      '.phone .shb-ausc-total{margin-left:auto;padding:4px 8px;border:1px solid rgba(56,189,248,.24);border-radius:999px;background:rgba(56,189,248,.10);color:#8fd8ff;font-size:10px;font-weight:800;white-space:nowrap}',
      '.phone .shb-ausc-chevron{width:17px;height:17px;flex:none;color:#8fc6ff;transition:transform .18s ease}',
      '.phone .shb-ausc-parent[aria-expanded=true] .shb-ausc-chevron{transform:rotate(180deg)}',
      '.phone .shb-ausc-children{display:grid;gap:5px;padding:7px 0 2px 9px}',
      '.phone .shb-ausc-children[hidden]{display:none!important}',
      '.phone .shb-ausc-child{box-sizing:border-box;min-height:45px;display:flex;align-items:center;gap:7px;padding:5px 7px 5px 10px;border-inline-start:2px solid rgba(56,189,248,.28);border-radius:0 11px 11px 0;color:#b9cde4;background:rgba(18,43,70,.34);font-size:13.5px;font-weight:650}',
      '.phone .shb-ausc-child-open{flex:1;min-width:0;min-height:35px;display:flex;align-items:center;gap:10px;padding:4px 2px;border:0;background:transparent;color:inherit;text-align:left;font:inherit}',
      '.phone .shb-ausc-child-open svg{width:19px;height:19px;flex:none}',
      '.phone .shb-ausc-child-open .shb-ausc-child-arrow{width:15px;height:15px;margin-left:auto;color:currentColor;opacity:.72}',
      '.phone .shb-ausc-download{width:34px;height:34px;flex:none;display:grid;place-items:center;border:1px solid rgba(56,189,248,.2);border-radius:10px;background:rgba(44,139,210,.1);color:#8fd8ff}',
      '.phone .shb-ausc-download svg{width:17px;height:17px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}',
      '.phone .shb-ausc-download:disabled{opacity:.65;cursor:default}',
      '.phone .shb-ausc-download.is-installed{color:#6ee7b7;border-color:rgba(110,231,183,.25)}',
      '.phone .shb-ausc-download.is-downloading{color:#8fd8ff}',
      '.phone .shb-ausc-download-spinner{width:15px;height:15px;border:2px solid rgba(143,216,255,.25);border-top-color:#8fd8ff;border-radius:50%;animation:shbAuscSpin .8s linear infinite}',
      '.phone .shb-ausc-child svg{width:19px;height:19px;flex:none}',
      '.phone .shb-ausc-child[data-system=heart] svg{color:#f28b9a}',
      '.phone .shb-ausc-child[data-system=lung] svg{color:#64c6ff}',
      '.phone.light .shb-ausc-parent{color:#173451;background:linear-gradient(110deg,rgba(47,139,255,.10),rgba(56,189,248,.05));border-color:rgba(47,139,255,.25)}',
      '.phone.light .shb-ausc-child{color:#395571;background:rgba(47,139,255,.045)}',
      '.phone.light .shb-ausc-total,.phone.light .shb-ausc-child-count{color:#17669b;background:rgba(47,139,255,.08);border-color:rgba(47,139,255,.18)}',
      '@keyframes shbAuscSpin{to{transform:rotate(360deg)}}'
    ].join('');
    document.head.appendChild(style);
  }
  function ensureAuscultationDrawerEntry(drawer) {
    if (!drawer || !drawer.querySelector) return false;
    var body = drawer.querySelector('.dr-body');
    if (!body) return false;
    if (body.querySelector('[data-shb-auscultation-menu]')) return true;
    installDrawerAuscultationStyles();
    body.insertAdjacentHTML('afterbegin', drawerAuscultationMarkup());
    return !!body.querySelector('[data-shb-auscultation-menu]');
  }
  function installDrawerToggleRecovery() {
    var previousToggleDrawer = window.toggleDrawer;
    if (typeof previousToggleDrawer !== 'function' ||
        previousToggleDrawer.__shbAuscultationDrawerRecovery) return false;
    function recoveredToggleDrawer() {
      var result = previousToggleDrawer.apply(this, arguments);
      var drawer = document.getElementById('drawer');
      if (drawer && drawer.classList && drawer.classList.contains('open')) {
        ensureAuscultationDrawerEntry(drawer);
        refreshDrawerButtons();
      }
      return result;
    }
    recoveredToggleDrawer.__shbAuscultationDrawerRecovery = true;
    recoveredToggleDrawer.__shbPreviousToggleDrawer = previousToggleDrawer;
    window.toggleDrawer = recoveredToggleDrawer;
    var drawer = document.getElementById('drawer');
    if (drawer && drawer.classList && drawer.classList.contains('open')) {
      ensureAuscultationDrawerEntry(drawer);
      refreshDrawerButtons();
    }
    return true;
  }
  function downloadPack(system) {
    if (!ROUTES[system]) return false;
    var state = packState(system);
    if (state.installed) {
      notify(TITLES[system] + ' is already downloaded.');
      refreshDrawerButton(system);
      return true;
    }
    if (state.downloading) {
      notify(TITLES[system] + ' is already downloading.');
      return true;
    }
    var started = false;
    try { started = !!window.ShbaceNative.startAuscultationPackDownload(system); }
    catch (_) { notify('Could not start the ' + TITLES[system] + ' download.'); }
    if (started) {
      lastPackError[system] = '';
      lastPackPhase[system] = 'downloading';
      notify(TITLES[system] + ' download started.');
      refreshPackPage(system);
    } else {
      lastPackError[system] = 'Could not start download.';
      lastPackPhase[system] = 'error';
      notify(TITLES[system] + ' download could not start. Check the connection and try again.');
      refreshPackPage(system);
    }
    refreshDrawerButton(system);
    return started;
  }
  function openAuscultation(system) {
    if (!ROUTES[system]) return false;
    setCurrentPage(ROUTES[system]);
    if (typeof window.renderAppDemo === 'function') window.renderAppDemo();
    if (typeof window.toggleDrawer === 'function') window.toggleDrawer(false);
    return true;
  }

  var mountedHosts = new Map();
  var adapterPromise = null;
  var adapterPromiseSystem = '';
  function ensureAuscultationAdapter(system) {
    if (window.__shbAuscultationAssets && window.__shbAuscultationAssets.system === system) return Promise.resolve();
    if (adapterPromise && adapterPromiseSystem === system) return adapterPromise;
    adapterPromiseSystem = system;
    adapterPromise = new Promise(function (resolve, reject) {
      var old = document.getElementById('shb-auscultation-adapter-script');
      if (old) old.remove();
      var script = document.createElement('script');
      script.id = 'shb-auscultation-adapter-script';
      script.async = true;
      script.src = new URL('js/auscultation/' + system + '/native-assets.js?v=shbace-integrated-3', document.baseURI).href;
      script.onload = function () {
        if (window.__shbAuscultationAssets && window.__shbAuscultationAssets.system === system) resolve();
        else reject(new Error('The offline ' + system + ' adapter did not initialize.'));
      };
      script.onerror = function () { reject(new Error('Could not load the offline ' + system + ' adapter.')); };
      document.head.appendChild(script);
    }).finally(function () { adapterPromise = null; adapterPromiseSystem = ''; });
    return adapterPromise;
  }
  function mountIntegratedHost(host) {
    if (!host || host.dataset.shbMounted === 'true' || host.dataset.shbMounting === 'true') return;
    var system = host.getAttribute('data-system') === 'lung' ? 'lung' : 'heart';
    host.dataset.shbMounting = 'true';
    var shadow = host.shadowRoot || host.attachShadow({ mode: 'open' });
    var base = new URL('js/auscultation/' + system + '/', document.baseURI);
    var cssFiles = ['styles.css', 'lung.css?v=3', 'teaching.css?v=4', 'library-pro.css?v=9',
      system === 'heart' ? 'heart-only.css' : 'lung-only.css'];
    var links = cssFiles.map(function (file) {
      return '<link rel="stylesheet" href="' + new URL(file, base).href + '">';
    }).join('');
    shadow.innerHTML = links + '<link rel="stylesheet" href="' +
      new URL('../shbace-integrated.css?v=4', base).href + '"><div class="shb-ausc-runtime shb-ausc-layout medara-library"><div class="shb-ausc-template-loading">Opening auscultation library…</div></div>';
    var root = shadow.querySelector('.shb-ausc-runtime');
    fetch(new URL('index.html', base), { cache: 'no-store' }).then(function (response) {
      if (!response.ok) throw new Error('Auscultation interface template is unavailable.');
      return response.text();
    }).then(function (html) {
      var parsed = new DOMParser().parseFromString(html, 'text/html');
      var shell = parsed.querySelector('.library-shell');
      if (!shell) throw new Error('Auscultation interface template is incomplete.');
      root.innerHTML = '';
      root.appendChild(document.importNode(shell, true));
      if (!root.querySelector('#toast')) {
        var toastEl = document.createElement('div');
        toastEl.id = 'toast'; toastEl.className = 'toast'; toastEl.setAttribute('role', 'status');
        root.appendChild(toastEl);
      }
      var heading = root.querySelector('.library-heading');
      var systemBar = root.querySelector('.system-bar');
      if (heading) heading.remove();
      if (systemBar) systemBar.remove();
      var eyebrow = root.querySelector('.viewer-title .small-eyebrow');
      if (eyebrow) eyebrow.textContent = '3D ANATOMY';
      var hint = root.querySelector('.scene-hint');
      if (hint) hint.textContent = 'Drag to rotate · Select a point to listen';
      var boneOpacity = root.querySelector('#bone-opacity');
      if (boneOpacity) boneOpacity.value = system === 'heart' ? '17' : '22';
      var callout = root.querySelector('.selected-callout');
      var controls = root.querySelector('.view-controls');
      if (callout && controls) controls.insertAdjacentElement('afterend', callout);
      return ensureAuscultationAdapter(system);
    }).then(function () {
      return import(new URL('auscultation-pro.js?v=shbace-integrated-5', base).href);
    }).then(function (runtime) {
      if (!host.isConnected) return;
      var dispose = runtime.mountAuscultation(root, system);
      mountedHosts.set(host, { dispose: dispose });
      host.dataset.shbMounted = 'true';
      delete host.dataset.shbMounting;
    }).catch(function (error) {
      delete host.dataset.shbMounting;
      var message = root.querySelector('#model-loading') || root.querySelector('.shb-ausc-template-loading');
      if (message) message.textContent = 'Could not open the auscultation library: ' + String(error && error.message || error);
      console.error('Shbace auscultation mount failed:', error);
    });
  }
  function scanIntegratedHosts() {
    document.querySelectorAll('[data-shb-ausc-host]').forEach(mountIntegratedHost);
    mountedHosts.forEach(function (mounted, host) {
      if (host.isConnected) return;
      try { if (mounted.dispose) mounted.dispose(); } catch (_) {}
      mountedHosts.delete(host);
    });
  }

  var style = document.createElement('style');
  style.id = 'shb-android-auscultation-page-styles';
  style.textContent = `
    .phone .shb-ausc-pack-page{min-height:calc(100dvh - 58px);padding:16px;box-sizing:border-box;background:radial-gradient(ellipse at 50% 4%,rgba(31,129,205,.16),transparent 48%),linear-gradient(160deg,#07172b,#06111f 75%);color:#eaf4ff}
    .phone .screen.app-shell:has(.shb-ausc-pack-page.is-library) .app-scroll{margin-left:-16px;margin-right:-16px}
    .phone .shb-ausc-pack-page.is-library{padding:0}
    .phone .shb-ausc-pack-gate{--gate-card:rgba(13,34,56,.78);position:relative;isolation:isolate;max-width:620px;min-height:430px;margin:28px auto;padding:30px 24px 26px;overflow:hidden;border:1px solid rgba(112,184,236,.22);border-radius:28px;background:radial-gradient(ellipse at 50% 0%,rgba(46,144,223,.2),transparent 48%),linear-gradient(145deg,rgba(17,48,76,.9),rgba(7,22,39,.96));box-shadow:0 22px 60px rgba(0,0,0,.28),inset 0 1px rgba(255,255,255,.08);backdrop-filter:blur(18px);text-align:center}
    .phone .shb-ausc-pack-gate:before{content:"";position:absolute;z-index:-1;inset:auto -32% -64% 24%;height:78%;border-radius:50%;background:radial-gradient(ellipse,rgba(52,157,230,.14),transparent 70%);pointer-events:none}
    .phone .shb-ausc-hero{position:relative;width:116px;height:116px;margin:0 auto 22px;display:grid;place-items:center;border-radius:50%;background:radial-gradient(circle,rgba(63,158,224,.17),rgba(47,135,208,.06) 63%,transparent 72%);box-shadow:0 0 48px rgba(48,159,225,.16)}
    .phone .shb-ausc-gate-icon{width:104px;height:104px;display:grid;place-items:center;border:1px solid rgba(129,199,241,.22);border-radius:50%;background:linear-gradient(145deg,rgba(59,142,212,.23),rgba(26,69,112,.18));animation:shbAuscHeroPulse 4s ease-in-out infinite}
    .phone .shb-ausc-gate-icon svg{width:82px;height:82px;overflow:visible;filter:drop-shadow(0 8px 14px rgba(31,117,184,.24))}
    .phone .shb-ausc-hero.is-downloading .shb-ausc-gate-icon svg{opacity:.22}
    .phone .shb-ausc-progress-ring{position:absolute;inset:0;display:grid;place-items:center;border-radius:50%;background:conic-gradient(from -90deg,#57d1f4 calc(var(--progress,0)*1%),rgba(134,187,224,.17) 0);filter:drop-shadow(0 0 10px rgba(56,190,238,.2))}
    .phone .shb-ausc-progress-ring[hidden]{display:none!important}
    .phone .shb-ausc-progress-ring:before{content:"";position:absolute;inset:6px;border:1px solid rgba(119,191,231,.19);border-radius:50%;background:var(--gate-card)}
    .phone .shb-ausc-progress-ring span{position:relative;z-index:1;padding:6px 9px;border:1px solid rgba(93,188,235,.22);border-radius:999px;background:rgba(9,29,49,.88);color:#e8f8ff;font-size:14px;font-weight:800;font-variant-numeric:tabular-nums}
    .phone .shb-ausc-pack-gate h1{margin:0;color:#eff8ff;font-size:25px;line-height:1.2;font-weight:780;letter-spacing:-.025em}
    .phone .shb-ausc-pack-description{max-width:330px;margin:10px auto 15px;color:#abc4da;font-size:14px;line-height:1.55}
    .phone .shb-ausc-size-pill{display:inline-flex;align-items:center;min-height:28px;padding:5px 11px;border:1px solid rgba(92,185,232,.24);border-radius:999px;background:rgba(36,135,191,.13);color:#92def8;font-size:12px;font-weight:760;letter-spacing:.015em}
    .phone .shb-ausc-pack-status{min-height:22px;margin:16px 0 4px;color:#9ebad2;font-size:13px;line-height:1.45}
    .phone .shb-ausc-pack-status.is-error{color:#ffb5bd}
    .phone .shb-ausc-pack-bytes{display:block;margin:0 0 12px;color:#8edbf5;font-size:12px;font-weight:700;font-variant-numeric:tabular-nums}
    .phone .shb-ausc-pack-bytes[hidden]{display:none!important}
    .phone .shb-ausc-primary{width:100%;min-height:56px;display:flex;align-items:center;justify-content:center;gap:10px;margin-top:12px;padding:14px 18px;border:1px solid rgba(151,220,255,.34);border-radius:17px;background:linear-gradient(110deg,#176fce,#178fc8 58%,#28b5d3);color:#fff;font-family:inherit;font-size:15px;font-weight:750;line-height:1.2;box-shadow:0 11px 28px rgba(18,119,195,.27),inset 0 1px rgba(255,255,255,.22);cursor:pointer;transition:transform .18s ease,filter .18s ease,box-shadow .18s ease}
    .phone .shb-ausc-primary:active{transform:translateY(1px) scale(.99)}
    .phone .shb-ausc-primary:disabled{opacity:.78;cursor:progress}
    .phone .shb-ausc-primary svg{width:19px;height:19px;flex:none;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
    .phone .shb-ausc-primary:disabled svg{animation:shbAuscDownloadFloat 1.7s ease-in-out infinite}
    .phone .shb-ausc-integrated{display:block;width:100%;min-width:0;margin:0;padding:0;background:transparent}
    .phone .shb-ausc-download-spinner{width:16px;height:16px;border:2px solid rgba(255,255,255,.35);border-top-color:#fff;border-radius:50%;display:inline-block;animation:shbAuscPackSpin .8s linear infinite}
    .phone.light .shb-ausc-pack-page{background:radial-gradient(ellipse at 50% 3%,rgba(64,154,222,.14),transparent 50%),linear-gradient(155deg,#edf4f8,#e5eef5 70%);color:#18324a}
    .phone.light .shb-ausc-pack-gate{--gate-card:rgba(249,252,254,.94);border-color:rgba(53,120,169,.18);background:radial-gradient(ellipse at 50% 0%,rgba(91,174,225,.2),transparent 49%),linear-gradient(145deg,rgba(255,255,255,.94),rgba(239,246,250,.94));box-shadow:0 22px 56px rgba(31,73,105,.13),inset 0 1px #fff}
    .phone.light .shb-ausc-gate-icon{border-color:rgba(65,140,189,.18);background:linear-gradient(145deg,rgba(101,183,224,.2),rgba(93,137,205,.1))}
    .phone.light .shb-ausc-pack-gate h1{color:#17314a}
    .phone.light .shb-ausc-pack-description{color:#536c81}
    .phone.light .shb-ausc-size-pill{border-color:rgba(38,126,181,.18);background:rgba(55,147,199,.09);color:#176895}
    .phone.light .shb-ausc-pack-status{color:#5b7185}
    .phone.light .shb-ausc-pack-status.is-error{color:#ac3f50}
    .phone.light .shb-ausc-pack-bytes{color:#176f9b}
    .phone.light .shb-ausc-progress-ring{background:conic-gradient(from -90deg,#188fc7 calc(var(--progress,0)*1%),rgba(43,113,159,.16) 0)}
    .phone.light .shb-ausc-progress-ring:before{background:var(--gate-card);border-color:rgba(53,121,168,.17)}
    .phone.light .shb-ausc-progress-ring span{background:rgba(246,251,254,.96);border-color:rgba(53,121,168,.18);color:#174768}
    .phone.light .shb-ausc-primary{background:linear-gradient(110deg,#176fbd,#188cb9 58%,#1599b3);box-shadow:0 11px 26px rgba(32,119,173,.2),inset 0 1px rgba(255,255,255,.3)}
    @keyframes shbAuscHeroPulse{0%,100%{transform:scale(1);box-shadow:0 0 0 0 rgba(75,181,235,.05)}50%{transform:scale(1.025);box-shadow:0 0 30px 4px rgba(75,181,235,.13)}}
    @keyframes shbAuscDownloadFloat{50%{transform:translateY(2px)}}
    @keyframes shbAuscPackSpin{to{transform:rotate(360deg)}}
    @media(max-width:430px){.phone .shb-ausc-pack-page{padding:12px}.phone .shb-ausc-pack-gate{min-height:0;margin:16px auto;padding:24px 18px 20px;border-radius:24px}.phone .shb-ausc-pack-gate h1{font-size:23px}.phone .shb-ausc-hero{margin-bottom:18px}}
    @media(prefers-reduced-motion:reduce){.phone .shb-ausc-gate-icon,.phone .shb-ausc-primary:disabled svg{animation:none!important}}
  `;
  document.head.appendChild(style);

  if (typeof window.__shbRegisterPage === 'function') {
    window.__shbRegisterPage(ROUTES.heart, function () { return renderPackPage('heart'); }, 'subjects');
    window.__shbRegisterPage(ROUTES.lung, function () { return renderPackPage('lung'); }, 'subjects');
  }
  window.shbOpenAuscultationPage = openAuscultation;
  window.shbDownloadAuscultationPack = function (system) { return downloadPack(system || 'heart'); };
  window.__SHBACE_AUSCULTATION_LIBRARY__ = {
    version:3,
    state:function (system) { return packState(system || 'heart'); },
    refresh:function (system) { refreshPackPage(system || 'heart'); },
    refreshDrawer:refreshDrawerButtons
  };

  document.addEventListener('click', function (event) {
    var pageDownload = event.target && event.target.closest
      ? event.target.closest('[data-shb-pack-download]') : null;
    if (pageDownload) {
      event.preventDefault();
      downloadPack(pageDownload.getAttribute('data-shb-pack-download'));
      return;
    }
    var open = event.target && event.target.closest
      ? event.target.closest('[data-shb-ausc-open]') : null;
    if (open) {
      event.preventDefault();
      openAuscultation(open.getAttribute('data-shb-ausc-open'));
      return;
    }
    var download = event.target && event.target.closest
      ? event.target.closest('[data-shb-ausc-download]') : null;
    if (download) {
      var system = download.getAttribute('data-shb-ausc-download');
      if (ROUTES[system]) {
        event.preventDefault();
        downloadPack(system);
      }
    }
  }, true);

  function onPackEvent(event) {
    var detail = event && event.detail;
    if (!detail || !ROUTES[detail.system]) return;
    var system = detail.system;
    if (detail.status === 'error') {
      lastPackError[system] = String(detail.error || 'Download failed');
      lastPackPhase[system] = 'error';
      notify(TITLES[system] + ' download failed: ' + String(detail.error || 'Unknown error'));
    } else if (detail.status === 'installed') {
      lastPackError[system] = '';
      lastPackPhase[system] = 'installed';
      notify(TITLES[system] + ' is ready for offline use.');
    } else if (detail.status === 'verifying') {
      lastPackPhase[system] = 'verifying';
    } else if (detail.downloading || detail.status === 'progress') {
      lastPackPhase[system] = 'downloading';
    }
    refreshPackPage(system);
  }
  installDrawerToggleRecovery();

  var auscultationPageObserver = new MutationObserver(scanIntegratedHosts);
  if (document.body) auscultationPageObserver.observe(document.body, { childList:true, subtree:true });
  scanIntegratedHosts();
  window.addEventListener('shbace-auscultation-pack-progress', onPackEvent);
  window.addEventListener('shbace-auscultation-pack-result', onPackEvent);
  setTimeout(refreshDrawerButtons, 0);
})();
