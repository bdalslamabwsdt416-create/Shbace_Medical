/* Android-only Electrocardiography library.
 * One complete offline data/model package; executable ECG modules are APK-bundled.
 */
(function () {
  'use strict';

  var ROUTE = 'electrocardiography';
  var native = window.ShbaceNative || (window.__SHBACE_CHROME_PWA__ && !window.Capacitor
    ? window.__SHBACE_WEB_PACKS__ : null);
  if (!native || typeof native.getEcgPackState !== 'function' ||
      typeof native.startEcgPackDownload !== 'function' ||
      window.__SHBACE_ECG_LIBRARY__) return;

  var CATEGORIES = [
    {id:'knowledge',title:'ECG Knowledge & Review',note:'Foundations, learning material and embedded assessment',number:'01',icon:'book-open'},
    {id:'electrophysiology',title:'Cardiac Electrophysiology',note:'Cellular action potentials and cardiac electrical activity',number:'02',icon:'activity'},
    {id:'conduction',title:'Cardiac Conduction & ECG Intervals',note:'Interactive conduction pathway and live 3D heart',number:'03',icon:'heart-pulse'},
    {id:'leads',title:'12-Lead ECG',note:'Lead placement, views and electrical axis',number:'04',icon:'panels-top-left'},
    {id:'measurement',title:'ECG Measurement Lab',note:'Measure, practise and interpret complete ECG tracings',number:'05',icon:'ruler'},
    {id:'interpretation',title:'ECG Interpretation',note:'Changes, rhythms, clinical cases, pacemaker and paediatric ECG',number:'06',icon:'scan-line'}
  ];
  var INTERPRETATION = [
    {id:'changes',title:'ECG Changes',note:'Morphological and segment changes'},
    {id:'rhythm',title:'Rhythm Library',note:'Rhythm patterns, mechanisms and embedded practice'},
    {id:'cases',title:'Clinical Cases',note:'Clinical interpretation and case-based reasoning'},
    {id:'pacemaker',title:'Pacemaker ECG',note:'Pacing patterns and ECG recognition'},
    {id:'paediatric',title:'Pediatric ECG Interpreter',note:'Pediatric interpretation and age-based references'}
  ];
  var state = null;
  var persistentRoot = null;
  var portal = null;
  var runtimePromise = null;
  var runtimeReady = false;
  var stage = 'home';
  var selectedCategory = '';
  var selectedSubcategory = '';
  var backStack = [];
  var lastDownloadError = '';
  var lastDownloadPhase = '';
  var renderOriginal = null;
  var navBackOriginal = null;

  function isEcgPage() {
    try { return String(appPage || '') === ROUTE; }
    catch (_) { return String(window.appPage || '') === ROUTE; }
  }
  function setPage(id) {
    try { appPage = id; }
    catch (_) { window.appPage = id; }
  }
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function notify(message) {
    try {
      if (typeof window.toast === 'function') window.toast(message);
      else if (typeof window.showToast === 'function') window.showToast(message);
    } catch (_) {}
  }
  function getState() {
    try {
      var raw = native.getEcgPackState();
      state = raw ? JSON.parse(raw) : {installed:false,downloading:false};
    } catch (error) {
      state = {installed:false,downloading:false,error:String(error && error.message || error)};
    }
    return state;
  }
  function isInstalled() { return !!(getState().installed); }

  function installStyles() {
    if (document.getElementById('shb-ecg-library-styles')) return;
    var style = document.createElement('style');
    style.id = 'shb-ecg-library-styles';
    style.textContent = [
      '.shb-ecg-library{--ecg-blue:#278be8;--ecg-cyan:#36b7df;--ecg-line:rgba(87,158,210,.24);width:100%;min-width:0;color:#e8f3ff}',
      '.shb-ecg-library *{box-sizing:border-box}',
      '.shb-ecg-library [hidden]{display:none!important}',
      '.shb-ecg-route{padding:0!important;overflow:visible!important}',
      '.shb-ecg-route>.shb-ecg-host{min-width:0}',
      '.shb-ecg-library .shb-ecg-gate{margin:10px 0 18px;padding:22px 17px;border-radius:18px;border:1px solid rgba(65,157,226,.32);background:radial-gradient(ellipse at 92% 4%,rgba(32,138,225,.22),transparent 52%),linear-gradient(145deg,#0d2742,#081929 70%);box-shadow:0 14px 34px rgba(0,0,0,.22)}',
      '.shb-ecg-library .shb-ecg-gate-icon{width:46px;height:46px;display:grid;place-items:center;border-radius:14px;background:linear-gradient(145deg,rgba(39,139,232,.28),rgba(54,183,223,.12));border:1px solid rgba(73,174,235,.3);color:#65caff;margin-bottom:15px}',
      '.shb-ecg-library .shb-ecg-gate-icon svg{width:25px;height:25px;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}',
      '.shb-ecg-library .shb-ecg-eyebrow{display:block;color:#66bff2;font-size:10px;font-weight:850;letter-spacing:.15em;text-transform:uppercase}',
      '.shb-ecg-library .shb-ecg-gate h1,.shb-ecg-library .shb-ecg-home h1{margin:7px 0 8px;color:#eff7ff;font-size:23px;line-height:1.18;font-weight:850}',
      '.shb-ecg-library .shb-ecg-gate p{color:#a9c1d9;font-size:13px;line-height:1.65;margin:8px 0}',
      '.shb-ecg-library .shb-ecg-gate-facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:19px 0}',
      '.shb-ecg-library .shb-ecg-gate-facts>div{min-width:0;padding:11px 7px;border-radius:12px;border:1px solid rgba(90,158,207,.2);background:rgba(24,62,96,.42);text-align:center}',
      '.shb-ecg-library .shb-ecg-gate-facts b{display:block;color:#f0f7ff;font-size:18px;font-weight:850}',
      '.shb-ecg-library .shb-ecg-gate-facts small{display:block;margin-top:4px;color:#95b3d0;font-size:10px;line-height:1.35}',
      '.shb-ecg-library .shb-ecg-package-status{display:block;min-height:34px;margin:12px 0 7px;color:#abc3da;font-size:12px;line-height:1.55}',
      '.shb-ecg-library .shb-ecg-progress{width:100%;height:7px;display:block;overflow:hidden;border:0;border-radius:99px;background:#142f49;accent-color:#36b7df}',
      '.shb-ecg-library .shb-ecg-progress::-webkit-progress-bar{background:#142f49;border-radius:99px}',
      '.shb-ecg-library .shb-ecg-progress::-webkit-progress-value{background:linear-gradient(90deg,#217edb,#3bc3e6);border-radius:99px}',
      '.shb-ecg-library .shb-ecg-primary{width:100%;min-height:48px;margin-top:9px;padding:12px 16px;border:1px solid rgba(85,195,239,.35);border-radius:13px;background:linear-gradient(105deg,#1678d7,#1b9dc8);color:#fff;font-family:inherit;font-size:14px;line-height:1.3;font-weight:800;cursor:pointer;box-shadow:0 8px 24px rgba(21,133,205,.19)}',
      '.shb-ecg-library .shb-ecg-primary:disabled{opacity:.62;cursor:default}',
      '.shb-ecg-library .shb-ecg-gate-note{display:block;margin-top:12px;color:#87a9c8;font-size:10px;line-height:1.55}',
      '.shb-ecg-library .shb-ecg-home{padding:7px 0 17px}',
      '.shb-ecg-library .shb-ecg-home-intro{color:#a5bdd5;font-size:12px;line-height:1.6;margin:0 0 16px}',
      '.shb-ecg-library .shb-ecg-package-chip{display:flex;align-items:center;gap:7px;width:max-content;max-width:100%;padding:6px 10px;margin:0 0 14px;border:1px solid rgba(69,170,221,.23);border-radius:999px;background:rgba(26,103,157,.13);color:#8edaff;font-size:10px;font-weight:750}',
      '.shb-ecg-library .shb-ecg-package-chip svg{width:13px;height:13px;stroke:currentColor;fill:none;stroke-width:2}',
      '.shb-ecg-library .shb-ecg-category-list{display:grid;grid-template-columns:1fr;gap:9px}',
      '.shb-ecg-library .shb-ecg-category{width:100%;min-width:0;display:grid;grid-template-columns:38px minmax(0,1fr) 18px;align-items:center;gap:11px;padding:13px 12px;border:1px solid rgba(79,150,203,.22);border-radius:14px;background:linear-gradient(115deg,rgba(17,48,77,.92),rgba(9,29,49,.98));color:#e7f3ff;text-align:left;cursor:pointer;box-shadow:0 8px 20px rgba(0,0,0,.13);transition:border-color .16s ease,transform .16s ease,background .16s ease}',
      '.shb-ecg-library .shb-ecg-category:active{transform:scale(.99)}',
      '.shb-ecg-library .shb-ecg-category:focus-visible,.shb-ecg-library .shb-ecg-back:focus-visible{outline:2px solid #42b9ed;outline-offset:3px}',
      '.shb-ecg-library .shb-ecg-category-icon{width:37px;height:37px;display:grid;place-items:center;border-radius:11px;background:linear-gradient(145deg,rgba(38,140,225,.24),rgba(41,181,207,.09));border:1px solid rgba(75,167,221,.22);color:#6ccafa}',
      '.shb-ecg-library .shb-ecg-category-icon svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round}',
      '.shb-ecg-library .shb-ecg-category-copy{min-width:0;display:block}',
      '.shb-ecg-library .shb-ecg-category-copy b{display:block;color:#eaf4ff;font-size:13px;line-height:1.35;font-weight:800}',
      '.shb-ecg-library .shb-ecg-category-copy small{display:block;margin-top:4px;color:#92adc8;font-size:10px;line-height:1.45;font-weight:450}',
      '.shb-ecg-library .shb-ecg-number{display:block;margin-bottom:3px;color:#59b7ed;font-size:9px;letter-spacing:.09em;font-weight:850}',
      '.shb-ecg-library .shb-ecg-chevron{width:17px;height:17px;stroke:#74b9e6;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
      '.shb-ecg-library .shb-ecg-view-heading{display:flex;align-items:center;gap:11px;margin:7px 0 16px;padding-bottom:13px;border-bottom:1px solid var(--ecg-line)}',
      '.shb-ecg-library .shb-ecg-back{width:38px;height:38px;flex:none;display:grid;place-items:center;border:1px solid rgba(80,155,209,.25);border-radius:11px;background:#102b45;color:#9bd8f8;cursor:pointer}',
      '.shb-ecg-library .shb-ecg-back svg{width:19px;height:19px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
      '.shb-ecg-library .shb-ecg-view-heading h2{margin:0;color:#eaf5ff;font-size:17px;line-height:1.3;font-weight:850}',
      '.shb-ecg-library .shb-ecg-view-heading p{margin:3px 0 0;color:#8faecc;font-size:10px;line-height:1.4}',
      '.shb-ecg-library .shb-ecg-subcategory-list{display:grid;gap:8px}',
      '.shb-ecg-library .shb-ecg-subcategory{width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 13px;border:1px solid rgba(79,150,203,.22);border-radius:13px;background:linear-gradient(110deg,rgba(17,48,77,.9),rgba(9,29,49,.98));color:#e7f3ff;text-align:left;cursor:pointer}',
      '.shb-ecg-library .shb-ecg-subcategory b{display:block;font-size:13px;font-weight:800}',
      '.shb-ecg-library .shb-ecg-subcategory small{display:block;margin-top:4px;color:#92adc8;font-size:10px;line-height:1.4}',
      '.shb-ecg-library .shb-ecg-template-host{width:100%;min-width:0}',
      '.shb-ecg-library .shb-ecg-error{padding:14px;border:1px solid rgba(250,130,130,.25);border-radius:12px;background:rgba(110,40,50,.12);color:#ffc5cc;font-size:12px;line-height:1.5}',
      '.shb-ecg-library .shb-ecg-error button{margin-top:10px;padding:8px 12px;border:1px solid rgba(120,190,230,.3);border-radius:9px;background:#11324f;color:#e9f6ff}',
      '.shb-ecg-library .shb-ecg-top-gap{height:5px}',
      '@media(min-width:560px){.shb-ecg-library .shb-ecg-category-list{grid-template-columns:repeat(2,minmax(0,1fr))}}'
    ].join('');
    style.textContent += [
      '.shb-ecg-library{font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif!important}',
      '.shb-ecg-library .shb-ecg-resume{width:100%;min-height:48px;margin:0 0 14px;padding:12px 16px;border:1px solid rgba(85,195,239,.4);border-radius:14px;background:linear-gradient(105deg,#1678d7,#1b9dc8);color:#fff;font:650 15px/1.3 Inter,system-ui,sans-serif}',
      '.shb-ecg-library .shb-ecg-number{display:none!important}',
      '.shb-ecg-library .shb-ecg-home h1{font-size:22px;font-weight:750;letter-spacing:-.025em}',
      '.shb-ecg-library .shb-ecg-category,.shb-ecg-library .shb-ecg-subcategory{border-radius:16px!important;padding:16px!important}',
      '.shb-ecg-library .shb-ecg-category-copy b,.shb-ecg-library .shb-ecg-subcategory b{font-size:16px!important;font-weight:650!important}',
      '.shb-ecg-library .shb-ecg-category-copy small,.shb-ecg-library .shb-ecg-subcategory small{font-size:13px!important;line-height:1.5!important}',
      '.shb-ecg-library .shb-ecg-view-heading h2{font-size:18px!important;font-weight:700!important}',
      '.shb-ecg-library .shb-ecg-view-heading p{font-size:13px!important;line-height:1.5!important}',
      ':is(.phone.light,body.light) .shb-ecg-library{color:#1d2b3a!important;background:#f5f7fa!important;--ecg-line:#d6e0e9}',
      ':is(.phone.light,body.light) .shb-ecg-library .shb-ecg-home h1,:is(.phone.light,body.light) .shb-ecg-library .shb-ecg-view-heading h2{color:#1d2b3a!important}',
      ':is(.phone.light,body.light) .shb-ecg-library .shb-ecg-home-intro,:is(.phone.light,body.light) .shb-ecg-library .shb-ecg-view-heading p{color:#52677d!important}',
      ':is(.phone.light,body.light) .shb-ecg-library :is(.shb-ecg-category,.shb-ecg-subcategory){background:linear-gradient(145deg,#fff,#f0f5f9)!important;border-color:#d6e0e9!important;color:#1d2b3a!important;box-shadow:0 8px 20px rgba(29,54,78,.07)!important}',
      ':is(.phone.light,body.light) .shb-ecg-library :is(.shb-ecg-category-copy b,.shb-ecg-subcategory b){color:#1d2b3a!important}',
      ':is(.phone.light,body.light) .shb-ecg-library :is(.shb-ecg-category-copy small,.shb-ecg-subcategory small){color:#52677d!important}',
      ':is(.phone.light,body.light) .shb-ecg-library .shb-ecg-category-icon{background:#e8f0f7!important;border-color:#d2dfeb!important;color:#176cb4!important}',
      ':is(.phone.light,body.light) .shb-ecg-library .shb-ecg-package-chip{color:#176cb4!important;background:#e8f0f7!important;border-color:#d6e0e9!important}',
      ':is(.phone.light,body.light) .shb-ecg-library .shb-ecg-resume{color:#fff!important;background:linear-gradient(105deg,#176cb4,#247ea9)!important}'
    ].join('');
    style.textContent += `
      .shb-ecg-library .shb-ecg-gate{--ecg-gate-surface:rgba(12,34,57,.82);position:relative;isolation:isolate;max-width:620px;min-height:460px;margin:18px auto 22px;padding:28px 22px 24px;overflow:hidden;border-radius:28px;border:1px solid rgba(115,190,239,.24);background:radial-gradient(ellipse at 50% 1%,rgba(49,151,226,.22),transparent 48%),linear-gradient(145deg,rgba(17,49,78,.92),rgba(7,23,40,.96));box-shadow:0 22px 58px rgba(0,0,0,.28),inset 0 1px rgba(255,255,255,.08);backdrop-filter:blur(18px);text-align:center}
      .shb-ecg-library .shb-ecg-gate:after{content:"";position:absolute;z-index:-1;left:15%;right:-18%;bottom:-58%;height:70%;border-radius:50%;background:radial-gradient(ellipse,rgba(55,152,225,.17),transparent 68%);pointer-events:none}
      .shb-ecg-library .shb-ecg-hero{position:relative;width:116px;height:116px;margin:0 auto 21px;display:grid;place-items:center;border-radius:50%;background:radial-gradient(circle,rgba(72,171,232,.18),rgba(39,120,194,.05) 65%,transparent 72%);box-shadow:0 0 48px rgba(48,159,225,.16)}
      .shb-ecg-library .shb-ecg-gate-icon{width:104px;height:104px;display:grid;place-items:center;border-radius:50%;border:1px solid rgba(129,199,241,.22);background:linear-gradient(145deg,rgba(61,143,212,.22),rgba(26,68,111,.18));animation:shbEcgHeroPulse 4s ease-in-out infinite}
      .shb-ecg-library .shb-ecg-gate-icon svg{width:84px;height:84px;filter:drop-shadow(0 8px 14px rgba(30,114,182,.24));transition:opacity .2s ease}
      .shb-ecg-library .shb-ecg-hero.is-downloading .shb-ecg-gate-icon svg{opacity:.2}
      .shb-ecg-library .shb-ecg-progress-ring{position:absolute;inset:0;display:grid;place-items:center;width:auto;height:auto;overflow:visible;border:0;border-radius:50%;background:conic-gradient(from -90deg,#54d4f5 calc(var(--progress,0)*1%),rgba(134,187,224,.17) 0);accent-color:initial;filter:drop-shadow(0 0 10px rgba(56,190,238,.22))}
      .shb-ecg-library .shb-ecg-progress-ring[hidden]{display:none!important}
      .shb-ecg-library .shb-ecg-progress-ring:before{content:"";position:absolute;inset:6px;border:1px solid rgba(119,191,231,.19);border-radius:50%;background:var(--ecg-gate-surface)}
      .shb-ecg-library .shb-ecg-progress-ring span{position:relative;z-index:1;padding:6px 9px;border:1px solid rgba(93,188,235,.22);border-radius:999px;background:rgba(9,29,49,.9);color:#e8f8ff;font-size:14px;font-weight:800;font-variant-numeric:tabular-nums}
      .shb-ecg-library .shb-ecg-gate h1{margin:0;color:#f0f8ff;font-size:25px;line-height:1.2;font-weight:780;letter-spacing:-.025em}
      .shb-ecg-library .shb-ecg-gate-description{max-width:340px;margin:10px auto 15px!important;color:#b1c8dd!important;font-size:14px!important;line-height:1.55!important}
      .shb-ecg-library .shb-ecg-size-pill{display:inline-flex;align-items:center;min-height:28px;padding:5px 11px;border:1px solid rgba(92,185,232,.24);border-radius:999px;background:rgba(36,135,191,.13);color:#92def8;font-size:12px;font-weight:760}
      .shb-ecg-library .shb-ecg-package-status{min-height:22px;margin:16px 0 4px;color:#9ebad2;font-size:13px;line-height:1.45}
      .shb-ecg-library .shb-ecg-package-status.is-error{color:#ffb5bd}
      .shb-ecg-library .shb-ecg-package-bytes{display:block;margin:0 0 12px;color:#8edbf5;font-size:12px;font-weight:700;font-variant-numeric:tabular-nums}
      .shb-ecg-library .shb-ecg-package-bytes[hidden]{display:none!important}
      .shb-ecg-library .shb-ecg-primary{width:100%;min-height:56px;display:flex;align-items:center;justify-content:center;gap:10px;margin-top:12px;padding:14px 18px;border:1px solid rgba(151,220,255,.34);border-radius:17px;background:linear-gradient(110deg,#176fce,#178fc8 58%,#28b5d3);color:#fff;font-family:inherit;font-size:15px;line-height:1.2;font-weight:750;box-shadow:0 11px 28px rgba(18,119,195,.27),inset 0 1px rgba(255,255,255,.22);transition:transform .18s ease,filter .18s ease,box-shadow .18s ease}
      .shb-ecg-library .shb-ecg-primary:active{transform:translateY(1px) scale(.99)}
      .shb-ecg-library .shb-ecg-primary:disabled{opacity:.78;cursor:progress}
      .shb-ecg-library .shb-ecg-primary svg{width:19px;height:19px;flex:none;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
      :is(.phone.light,body.light) .shb-ecg-library .shb-ecg-gate{--ecg-gate-surface:rgba(249,252,254,.95);border-color:rgba(53,120,169,.18);background:radial-gradient(ellipse at 50% 0%,rgba(91,174,225,.2),transparent 49%),linear-gradient(145deg,rgba(255,255,255,.95),rgba(239,246,250,.95));box-shadow:0 22px 56px rgba(31,73,105,.13),inset 0 1px #fff}
      :is(.phone.light,body.light) .shb-ecg-library .shb-ecg-gate h1{color:#17314a}
      :is(.phone.light,body.light) .shb-ecg-library .shb-ecg-gate-description{color:#536c81!important}
      :is(.phone.light,body.light) .shb-ecg-library .shb-ecg-size-pill{border-color:rgba(38,126,181,.18);background:rgba(55,147,199,.09);color:#176895}
      :is(.phone.light,body.light) .shb-ecg-library .shb-ecg-package-status{color:#5b7185}
      :is(.phone.light,body.light) .shb-ecg-library .shb-ecg-package-status.is-error{color:#ac3f50}
      :is(.phone.light,body.light) .shb-ecg-library .shb-ecg-package-bytes{color:#176f9b}
      :is(.phone.light,body.light) .shb-ecg-library .shb-ecg-progress-ring{background:conic-gradient(from -90deg,#188fc7 calc(var(--progress,0)*1%),rgba(43,113,159,.16) 0)}
      :is(.phone.light,body.light) .shb-ecg-library .shb-ecg-progress-ring:before{background:var(--ecg-gate-surface);border-color:rgba(53,121,168,.17)}
      :is(.phone.light,body.light) .shb-ecg-library .shb-ecg-progress-ring span{background:rgba(246,251,254,.96);border-color:rgba(53,121,168,.18);color:#174768}
      :is(.phone.light,body.light) .shb-ecg-library .shb-ecg-primary{background:linear-gradient(110deg,#176fbd,#188cb9 58%,#1599b3);box-shadow:0 11px 26px rgba(32,119,173,.2),inset 0 1px rgba(255,255,255,.3)}
      @keyframes shbEcgHeroPulse{0%,100%{transform:scale(1);box-shadow:0 0 0 0 rgba(75,181,235,.05)}50%{transform:scale(1.025);box-shadow:0 0 30px 4px rgba(75,181,235,.13)}}
      @media(max-width:430px){.shb-ecg-library .shb-ecg-gate{min-height:0;margin:14px auto 20px;padding:24px 18px 20px;border-radius:24px}.shb-ecg-library .shb-ecg-gate h1{font-size:23px}.shb-ecg-library .shb-ecg-hero{margin-bottom:18px}}
      @media(prefers-reduced-motion:reduce){.shb-ecg-library .shb-ecg-gate-icon{animation:none!important}}
    `;
    document.head.appendChild(style);
  }

  function addStylesheet(id, path) {
    var existing = document.getElementById(id);
    if (existing) {
      if (existing.sheet) return Promise.resolve();
      return new Promise(function (resolve) {
        existing.addEventListener('load', resolve, {once:true});
        existing.addEventListener('error', resolve, {once:true});
      });
    }
    return new Promise(function (resolve) {
      var link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = new URL(path, document.baseURI).href;
      link.addEventListener('load', resolve, {once:true});
      link.addEventListener('error', function () {
        console.warn('SHBACE ECG stylesheet could not load:', path);
        resolve();
      }, {once:true});
      document.head.appendChild(link);
    });
  }
  function getPortal() {
    if (portal) return portal;
    portal = document.createElement('div');
    portal.id = 'shbEcgPersistentPortal';
    portal.hidden = true;
    portal.setAttribute('aria-hidden','true');
    document.body.appendChild(portal);
    return portal;
  }

  function routeMarkup() {
    return (typeof window.appHeader === 'function' ? window.appHeader('Electrocardiography') : '') +
      '<div class="rs shb-ecg-route"><div class="shb-ecg-host" data-shb-ecg-host></div></div>';
  }

  function createRoot() {
    if (persistentRoot) return persistentRoot;
    installStyles();
    persistentRoot = document.createElement('section');
    persistentRoot.id = 'shbEcgPersistentRoot';
    persistentRoot.className = 'shb-ecg-library';
    persistentRoot.innerHTML = [
      '<section class="shb-ecg-gate" id="shbEcgDownloadGate">',
        '<div class="shb-ecg-hero">',
          '<div class="shb-ecg-gate-icon" aria-hidden="true"><svg viewBox="0 0 120 120"><defs><linearGradient id="shbEcgHeartFill" x1="25" y1="24" x2="94" y2="98" gradientUnits="userSpaceOnUse"><stop stop-color="#83e3f4"/><stop offset="1" stop-color="#367fdf"/></linearGradient></defs><path d="M60 96S22 73 22 47c0-14 10-23 23-23 8 0 13 5 15 12 3-7 9-12 17-12 13 0 22 9 22 23 0 26-39 49-39 49Z" fill="url(#shbEcgHeartFill)" fill-opacity=".92" stroke="#b6f3ff" stroke-width="2.4" stroke-linejoin="round"/><path d="M17 59h22l8-14 10 29 10-18h12l6-10 7 15h11" fill="none" stroke="#fff" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"/></svg></div>',
          '<div class="shb-ecg-progress shb-ecg-progress-ring" id="shbEcgPackageProgress" role="progressbar" aria-label="ECG library download progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" hidden><span id="shbEcgProgressLabel">0%</span></div>',
        '</div>',
        '<h1>Electrocardiography</h1>',
        '<p class="shb-ecg-gate-description">Explore clinical ECGs and interactive learning tools, offline.</p>',
        '<span class="shb-ecg-size-pill">15.3 MB</span>',
        '<div class="shb-ecg-package-status" id="shbEcgPackageStatus" role="status">Ready to download</div>',
        '<div class="shb-ecg-package-bytes" id="shbEcgPackageBytes" hidden>0.0 MB / 15.3 MB</div>',
        '<button class="shb-ecg-primary" id="shbEcgPackageDownload" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 18v3h16v-3"/></svg><span id="shbEcgPackageDownloadLabel">Download ECG library</span></button>',
      '</section>',
      '<section class="shb-ecg-home" id="shbEcgHome" hidden>',
        '<h1>Electrocardiography</h1>',
        '<p class="shb-ecg-home-intro">Choose a section to begin. Each section opens its original learning tools and interactive content.</p>',
        '<button class="shb-ecg-resume" id="shbEcgResume" type="button" hidden>Continue learning</button>',
        '<div class="shb-ecg-category-list" id="shbEcgCategoryList"></div>',
      '</section>',
      '<section id="shbEcgInterpretationList" hidden>',
        '<div class="shb-ecg-view-heading"><button type="button" class="shb-ecg-back" data-ecg-back aria-label="Back to ECG sections"><svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/><path d="M9 12h12"/></svg></button><div><h2>ECG Interpretation</h2><p>Choose an interpretation topic</p></div></div>',
        '<div class="shb-ecg-subcategory-list" id="shbEcgSubcategoryList"></div>',
      '</section>',
      '<section id="shbEcgCategoryDetail" hidden>',
        '<div class="shb-ecg-view-heading"><button type="button" class="shb-ecg-back" data-ecg-back aria-label="Back"><svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/><path d="M9 12h12"/></svg></button><div><h2 id="shbEcgDetailTitle"></h2><p id="shbEcgDetailSubtitle">Learning module</p></div></div>',
        '<div class="shb-ecg-template-host" id="shbEcgTemplateHost" hidden></div>',
      '</section>'
    ].join('');
    persistentRoot.appendChild(document.createElement('div')).className = 'shb-ecg-top-gap';
    getPortal().appendChild(persistentRoot);
    fillCategoryLists();
    refreshPackageUI();
    return persistentRoot;
  }

  function chevron() {
    return '<svg class="shb-ecg-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
  }
  function iconSvg(name) {
    var icons = {
      'book-open':'<path d="M3 5.5A2.5 2.5 0 0 1 5.5 3H12v17H5.5A2.5 2.5 0 0 0 3 22.5z"/><path d="M21 5.5A2.5 2.5 0 0 0 18.5 3H12v17h6.5a2.5 2.5 0 0 1 2.5 2.5z"/>',
      'activity':'<path d="M3 12h4l2.2-6 4.2 12 2.2-6H21"/>',
      'heart-pulse':'<path d="M20.8 8.8c0 5.1-8.8 11-8.8 11s-8.8-5.9-8.8-11A4.8 4.8 0 0 1 12 6.1a4.8 4.8 0 0 1 8.8 2.7Z"/><path d="M3.5 12h4l2-4 3.1 8 2.1-4h5.8"/>',
      'panels-top-left':'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 9v12"/>',
      'ruler':'<path d="m21 8-13 13-5-5L16 3z"/><path d="m7.5 16.5 2 2m1-5 2 2m1-5 2 2"/>',
      'scan-line':'<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M3 12h4l2-4 4 8 2-4h6"/>'
    };
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (icons[name] || icons.activity) + '</svg>';
  }
  function fillCategoryLists() {
    var categoryList = persistentRoot.querySelector('#shbEcgCategoryList');
    var subList = persistentRoot.querySelector('#shbEcgSubcategoryList');
    categoryList.innerHTML = CATEGORIES.map(function (item) {
      return '<button type="button" class="shb-ecg-category" data-ecg-category="' + item.id + '">' +
        '<span class="shb-ecg-category-icon">' + iconSvg(item.icon) + '</span>' +
        '<span class="shb-ecg-category-copy"><span class="shb-ecg-number">' + item.number + ' / ECG SECTION</span>' +
        '<b>' + esc(item.title) + '</b><small>' + esc(item.note) + '</small></span>' + chevron() + '</button>';
    }).join('');
    subList.innerHTML = INTERPRETATION.map(function (item) {
      return '<button type="button" class="shb-ecg-subcategory" data-ecg-subcategory="' + item.id + '">' +
        '<span><b>' + esc(item.title) + '</b><small>' + esc(item.note) + '</small></span>' + chevron() + '</button>';
    }).join('');
  }

  function readResumeRecord() {
    try { return JSON.parse(localStorage.getItem('shbace.ecg.resume.v1') || 'null'); }
    catch (_) { return null; }
  }
  function saveResumeRecord(category, subcategory) {
    try { localStorage.setItem('shbace.ecg.resume.v1', JSON.stringify({category:category,subcategory:subcategory || ''})); }
    catch (_) {}
  }
  function resumeLearning() {
    var record = readResumeRecord();
    if (!record || !record.category) return;
    if (record.category === 'interpretation' && record.subcategory) {
      openCategory('interpretation');
      ensureRuntime().then(function () {
        openInterpretationSubcategory(record.subcategory);
        setTimeout(function () { if (window.__shbEcgResumeStudy) window.__shbEcgResumeStudy(); }, 260);
      }).catch(function () {});
      return;
    }
    openCategory(record.category);
    ensureRuntime().then(function () {
      setTimeout(function () { if (window.__shbEcgResumeStudy) window.__shbEcgResumeStudy(); }, 220);
    }).catch(function () {});
  }
  function refreshResume() {
    if (!persistentRoot) return;
    var button = persistentRoot.querySelector('#shbEcgResume');
    if (!button) return;
    var record = readResumeRecord();
    var item = record && record.category === 'interpretation' && record.subcategory
      ? INTERPRETATION.find(function (entry) { return entry.id === record.subcategory; })
      : null;
    if (!item) item = CATEGORIES.find(function (entry) { return entry.id === (record && record.category); });
    button.hidden = !getState().installed || !item;
    if (item) button.textContent = 'Continue · ' + item.title;
    button.onclick = resumeLearning;
  }

  function refreshPackageUI(detail) {
    if (!persistentRoot) return;
    var s = getState();
    var gate = persistentRoot.querySelector('#shbEcgDownloadGate');
    var home = persistentRoot.querySelector('#shbEcgHome');
    var status = persistentRoot.querySelector('#shbEcgPackageStatus');
    var progress = persistentRoot.querySelector('#shbEcgPackageProgress');
    var progressLabel = persistentRoot.querySelector('#shbEcgProgressLabel');
    var bytesLabel = persistentRoot.querySelector('#shbEcgPackageBytes');
    var hero = persistentRoot.querySelector('.shb-ecg-hero');
    var button = persistentRoot.querySelector('#shbEcgPackageDownload');
    var buttonLabel = persistentRoot.querySelector('#shbEcgPackageDownloadLabel');
    if (s.installed) {
      gate.hidden = true;
      home.hidden = stage !== 'home';
      refreshResume();
      return;
    }
    gate.hidden = false;
    home.hidden = true;
    var downloaded = Number(detail && detail.downloadedBytes != null ? detail.downloadedBytes : s.downloadedBytes || 0);
    var total = Number(detail && detail.totalBytes || s.totalBytes || s.packageBytes || 16074650);
    var pct = total > 0 ? Math.max(0, Math.min(100, Math.round(downloaded / total * 100))) : 0;
    var verifying = !!s.downloading && (lastDownloadPhase === 'verifying' || pct >= 100);
    var failed = !s.downloading && !!(s.error || lastDownloadError);
    progress.hidden = !s.downloading;
    progress.style.setProperty('--progress', pct);
    progress.setAttribute('aria-valuenow', String(pct));
    progressLabel.textContent = pct + '%';
    hero.classList.toggle('is-downloading', !!s.downloading);
    bytesLabel.hidden = !s.downloading;
    bytesLabel.textContent = (downloaded / 1048576).toFixed(1) + ' MB / 15.3 MB';
    button.disabled = !!s.downloading;
    buttonLabel.textContent = s.downloading ? (verifying ? 'Verifying…' : 'Downloading…') : failed ? 'Retry download' : 'Download ECG library';
    status.classList.toggle('is-error', failed);
    if (s.downloading) status.textContent = verifying ? 'Verifying ECG files…' : 'Downloading ECG library…';
    else if (failed) status.textContent = 'Download failed. Check your connection and try again.';
    else status.textContent = 'Ready to download';
  }

  function refreshDrawerButton() {
    var button = document.querySelector('[data-shb-ecg-download]');
    if (!button) return;
    var s = getState();
    button.disabled = !!s.downloading || !!s.installed;
    button.title = s.installed ? 'ECG package installed' : (s.downloading ? 'Downloading ECG package…' : 'Download ECG package');
    button.setAttribute('aria-label', button.title);
    button.innerHTML = s.installed
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>'
      : s.downloading
        ? '<span class="shb-ecg-spinner" aria-hidden="true"></span>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 18v3h16v-3"/></svg>';
    button.classList.toggle('is-installed', !!s.installed);
    button.classList.toggle('is-downloading', !!s.downloading);
  }
  function startDownload() {
    var s = getState();
    if (s.installed) { notify('The complete ECG package is already installed.'); refreshDrawerButton(); return true; }
    if (s.downloading) { notify('The ECG package is already downloading.'); return true; }
    var started = false;
    try { started = !!native.startEcgPackDownload(); }
    catch (error) { lastDownloadError = String(error && error.message || error); }
    if (started) {
      lastDownloadError = '';
      lastDownloadPhase = 'downloading';
      notify('The complete ECG package download has started.');
    } else {
      lastDownloadPhase = 'error';
      if (!lastDownloadError) lastDownloadError = 'Check the internet connection and available storage, then try again.';
      notify('The ECG package could not start downloading.');
    }
    refreshPackageUI();
    refreshDrawerButton();
    return started;
  }

  function loadScriptModule(path) {
    return import(new URL(path, document.baseURI).href);
  }
  function ensureRuntime() {
    if (runtimeReady) return Promise.resolve(true);
    if (runtimePromise) return runtimePromise;
    runtimePromise = (async function () {
      var host = persistentRoot.querySelector('#shbEcgTemplateHost');
      var status = persistentRoot.querySelector('#shbEcgDetailSubtitle');
      status.textContent = 'Loading the ECG learning engine…';
      await Promise.all([
        addStylesheet('shb-ecg-core-css','js/ecg/shbace-ecg-core.css?v=shbace-theme-core-3'),
        addStylesheet('shb-ecg-specialty-css','js/ecg/shbace-ecg-specialty.css?v=shbace-theme-specialty-3'),
        addStylesheet('shb-ecg-native-theme','js/ecg/shbace-ecg-theme.css?v=shbace-native-theme-9')
      ]);
      await loadScriptModule(window.ShbaceNative ? 'js/ecg/native-assets.js' : 'js/ecg/web-assets.js');
      if (!window.__shbEcgAssets || typeof window.__shbEcgPrepareAssets !== 'function') {
        throw new Error('The offline ECG asset adapter is unavailable.');
      }
      await window.__shbEcgPrepareAssets();
      var response = await fetch(new URL('js/ecg/template.html', document.baseURI), {cache:'no-store'});
      if (!response.ok) throw new Error('The ECG learning interface could not be loaded from the app package.');
      var markup = await response.text();
      var parsed = new DOMParser().parseFromString(markup, 'text/html');
      var main = parsed.querySelector('.ecg-main');
      if (!main) throw new Error('The ECG source template is incomplete.');
      host.innerHTML = '';
      var original = document.createElement('div');
      original.id = 'shbEcgOriginalRoot';
      original.className = 'shb-ecg-root';
      original.appendChild(document.importNode(main, true));
      host.appendChild(original);
      window.__shbEcgActive = true;
      await loadScriptModule('js/ecg/shbace-ecg-ui.js?v=shbace-design-system-13');
      await loadScriptModule('js/ecg/ecg.js?v=shbace-design-study-6');
      await loadScriptModule('js/ecg/cardiac-electrophysiology.js');
      await loadScriptModule('js/ecg/ecg-measurement.js?v=shb-measurement-case-read-6');
      await loadScriptModule('js/ecg/ecg-clinical-skills.js');
      await loadScriptModule('js/ecg/ecg-pediatric-interpreter.js?v=pediatric-layout-1');
      await loadScriptModule('js/ecg/ecg-pediatric-paper-guide.js?v=visual-grid-theme-7');
      await loadScriptModule('js/ecg/shbace-ecg-study.js?v=study-tools-progress-2');
      runtimeReady = true;
      status.textContent = '';
      return true;
    })().catch(function (error) {
      runtimePromise = null;
      var host = persistentRoot && persistentRoot.querySelector('#shbEcgTemplateHost');
      if (host) host.innerHTML = '<div class="shb-ecg-error">The ECG module could not start: ' + esc(error && error.message || error) +
        '<br><button type="button" data-ecg-retry>Retry loading ECG</button></div>';
      console.error('SHBACE ECG runtime failed to initialise:', error);
      throw error;
    }).finally(function () {
      if (runtimeReady) runtimePromise = null;
    });
    return runtimePromise;
  }

  function scrollEcgViewportTop() {
    function reset() {
      var scroller = document.querySelector('#phoneContent .app-shell>.app-scroll:not(.pg-ghost)');
      if (!scroller) return;
      try { scroller.scrollTo({top:0,left:0,behavior:'instant'}); }
      catch (_) { scroller.scrollTop = 0; }
    }
    reset();
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(reset);
      requestAnimationFrame(function () { requestAnimationFrame(reset); });
    }
  }

  function activateTab(id) {
    window.__shbEcgActive = true;
    var button = persistentRoot.querySelector('[data-tab="' + id + '"]');
    if (button) {
      button.click();
      scrollEcgViewportTop();
    }
  }
  function activateInterpretationTab(id) {
    var button = persistentRoot.querySelector('[data-interpretation-tab="' + id + '"]');
    if (button) button.click();
    activateTab('interpretation');
  }
  function hideTemplate() {
    var host = persistentRoot.querySelector('#shbEcgTemplateHost');
    if (host) host.hidden = true;
    window.__shbEcgActive = false;
    if (runtimeReady) {
      var knowledge = persistentRoot.querySelector('[data-tab="knowledge"]');
      if (knowledge) knowledge.click();
    }
  }
  function openCategory(id) {
    var item = CATEGORIES.find(function (entry) { return entry.id === id; });
    if (!item) return;
    if (!isInstalled()) { refreshPackageUI(); notify('Download the complete ECG package first.'); return; }
    backStack.push('home');
    stage = id === 'interpretation' ? 'interpretation-list' : 'detail';
    selectedCategory = id;
    saveResumeRecord(id, '');
    refreshResume();
    selectedSubcategory = '';
    persistentRoot.querySelector('#shbEcgHome').hidden = true;
    persistentRoot.querySelector('#shbEcgInterpretationList').hidden = true;
    persistentRoot.querySelector('#shbEcgCategoryDetail').hidden = false;
    persistentRoot.querySelector('#shbEcgDetailTitle').textContent = item.title;
    persistentRoot.querySelector('#shbEcgDetailSubtitle').textContent = item.note;
    persistentRoot.querySelector('#shbEcgTemplateHost').hidden = id === 'interpretation';
    scrollEcgViewportTop();
    ensureRuntime().then(function () {
      if (id === 'interpretation') {
        hideTemplate();
        persistentRoot.querySelector('#shbEcgCategoryDetail').hidden = true;
        persistentRoot.querySelector('#shbEcgInterpretationList').hidden = false;
      } else {
        persistentRoot.querySelector('#shbEcgTemplateHost').hidden = false;
        activateTab(id);
      }
    }).catch(function () {
      persistentRoot.querySelector('#shbEcgCategoryDetail').hidden = false;
      persistentRoot.querySelector('#shbEcgTemplateHost').hidden = false;
    });
  }
  function openInterpretationSubcategory(id) {
    var item = INTERPRETATION.find(function (entry) { return entry.id === id; });
    if (!item) return;
    backStack.push('interpretation-list');
    stage = 'detail';
    selectedSubcategory = id;
    saveResumeRecord('interpretation', id);
    refreshResume();
    persistentRoot.querySelector('#shbEcgInterpretationList').hidden = true;
    persistentRoot.querySelector('#shbEcgCategoryDetail').hidden = false;
    persistentRoot.querySelector('#shbEcgDetailTitle').textContent = item.title;
    persistentRoot.querySelector('#shbEcgDetailSubtitle').textContent = item.note;
    scrollEcgViewportTop();
    ensureRuntime().then(function () {
      persistentRoot.querySelector('#shbEcgTemplateHost').hidden = false;
      activateInterpretationTab(id);
    }).catch(function () {
      persistentRoot.querySelector('#shbEcgCategoryDetail').hidden = false;
      persistentRoot.querySelector('#shbEcgTemplateHost').hidden = false;
    });
  }

  function showHome() {
    stage = 'home';
    selectedCategory = '';
    selectedSubcategory = '';
    hideTemplate();
    persistentRoot.querySelector('#shbEcgHome').hidden = false;
    persistentRoot.querySelector('#shbEcgInterpretationList').hidden = true;
    persistentRoot.querySelector('#shbEcgCategoryDetail').hidden = true;
    scrollEcgViewportTop();
  }
  function showInterpretationList() {
    stage = 'interpretation-list';
    selectedSubcategory = '';
    hideTemplate();
    persistentRoot.querySelector('#shbEcgHome').hidden = true;
    persistentRoot.querySelector('#shbEcgCategoryDetail').hidden = true;
    persistentRoot.querySelector('#shbEcgInterpretationList').hidden = false;
    scrollEcgViewportTop();
  }
  function showDetail() {
    stage = 'detail';
    persistentRoot.querySelector('#shbEcgHome').hidden = true;
    persistentRoot.querySelector('#shbEcgInterpretationList').hidden = true;
    persistentRoot.querySelector('#shbEcgCategoryDetail').hidden = false;
    if (selectedCategory === 'interpretation') {
      var item = INTERPRETATION.find(function (entry) { return entry.id === selectedSubcategory; });
      if (item) persistentRoot.querySelector('#shbEcgDetailTitle').textContent = item.title;
    }
    scrollEcgViewportTop();
  }
  function internalBack() {
    if (!isEcgPage() || !persistentRoot || backStack.length === 0) return false;
    var previous = backStack.pop();
    if (previous === 'interpretation-list') {
      showInterpretationList();
    } else {
      showHome();
    }
    return true;
  }

  function drawerMarkup() {
    return '<section class="shb-ecg-drawer" data-shb-ecg-menu="1">' +
      '<div class="shb-ecg-drawer-row">' +
        '<button type="button" class="shb-ecg-drawer-open" data-shb-ecg-open>' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h3l2.2-6 4.1 12 2.2-7 1.5 4H21"/></svg>' +
          '<span>Electrocardiography</span>' +
          '<svg class="shb-ecg-drawer-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>' +
        '</button>' +
      '</div></section>';
  }
  function installDrawerStyles() {
    if (document.getElementById('shb-ecg-drawer-styles')) return;
    var style = document.createElement('style');
    style.id = 'shb-ecg-drawer-styles';
    style.textContent = [
      '.phone .shb-ecg-drawer{margin:5px 0 5px;padding:0 2px}',
      '.phone .shb-ecg-drawer-row{display:flex;align-items:center;gap:7px;padding:4px 6px;border:1px solid rgba(56,189,248,.25);border-radius:13px;background:linear-gradient(110deg,rgba(47,139,255,.13),rgba(56,189,248,.045))}',
      '.phone .shb-ecg-drawer-open{flex:1;min-width:0;min-height:43px;display:flex;align-items:center;gap:10px;padding:8px 7px;border:0;background:transparent;color:#e7f4ff;text-align:left;font-family:inherit;font-size:13.5px;font-weight:700;cursor:pointer}',
      '.phone .shb-ecg-drawer-open svg{width:20px;height:20px;flex:none;stroke:#62c6ff;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}',
      '.phone .shb-ecg-drawer-open .shb-ecg-drawer-chevron{width:15px;height:15px;margin-left:auto;stroke:#8fc6ff;opacity:.76}',
      '.phone .shb-ecg-download{width:34px;height:34px;flex:none;display:grid;place-items:center;border:1px solid rgba(56,189,248,.2);border-radius:10px;background:rgba(44,139,210,.1);color:#8fd8ff;cursor:pointer}',
      '.phone .shb-ecg-download svg{width:17px;height:17px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}',
      '.phone .shb-ecg-download:disabled{opacity:.62;cursor:default}',
      '.phone .shb-ecg-download.is-installed{color:#6ee7b7;border-color:rgba(110,231,183,.25)}',
      '.phone .shb-ecg-download.is-downloading{color:#8fd8ff}',
      '.phone .shb-ecg-spinner{width:15px;height:15px;border:2px solid rgba(143,216,255,.25);border-top-color:#8fd8ff;border-radius:50%;animation:shbEcgSpin .8s linear infinite}',
      '.phone.light .shb-ecg-drawer-row{background:linear-gradient(110deg,rgba(47,139,255,.08),rgba(56,189,248,.025));border-color:rgba(47,139,255,.2)}',
      '.phone.light .shb-ecg-drawer-open{color:#173451}',
      '@keyframes shbEcgSpin{to{transform:rotate(360deg)}}',
      '.shb-ecg-route{width:100%;min-width:0}'
    ].join('');
    document.head.appendChild(style);
  }
  function ensureDrawerEntry() {
    var drawer = document.getElementById('drawer');
    var body = drawer && drawer.querySelector('.dr-body');
    if (!body || body.querySelector('[data-shb-ecg-menu]')) { refreshDrawerButton(); return; }
    installDrawerStyles();
    var ausc = body.querySelector('[data-shb-auscultation-menu]');
    if (ausc) ausc.insertAdjacentHTML('afterend', drawerMarkup());
    else body.insertAdjacentHTML('afterbegin', drawerMarkup());
    refreshDrawerButton();
  }

  function openPage() {
    setPage(ROUTE);
    if (typeof window.renderAppDemo === 'function') window.renderAppDemo();
    scrollEcgViewportTop();
    if (typeof window.toggleDrawer === 'function') window.toggleDrawer(false);
  }
  function onClick(event) {
    var target = event.target && event.target.closest ? event.target : null;
    if (!target) return;
    var open = target.closest('[data-shb-ecg-open]');
    if (open) { event.preventDefault(); openPage(); return; }
    var download = target.closest('[data-shb-ecg-download],#shbEcgPackageDownload');
    if (download) { event.preventDefault(); startDownload(); return; }
    var category = target.closest('[data-ecg-category]');
    if (category) { event.preventDefault(); openCategory(category.getAttribute('data-ecg-category')); return; }
    var subcategory = target.closest('[data-ecg-subcategory]');
    if (subcategory) { event.preventDefault(); openInterpretationSubcategory(subcategory.getAttribute('data-ecg-subcategory')); return; }
    if (target.closest('[data-ecg-back]')) { event.preventDefault(); internalBack(); return; }
    if (target.closest('[data-ecg-retry]')) {
      event.preventDefault();
      var host = persistentRoot.querySelector('#shbEcgTemplateHost');
      if (host) host.innerHTML = '';
      runtimeReady = false; runtimePromise = null;
      ensureRuntime();
    }
  }

  function placePersistentRoot() {
    var host = document.querySelector('[data-shb-ecg-host]');
    if (!host) return;
    host.appendChild(createRoot());
    refreshPackageUI();
    refreshDrawerButton();
  }
  function installNavigationHooks() {
    if (typeof window.renderAppDemo === 'function' && !window.__SHBACE_ECG_RENDER_HOOK__) {
      renderOriginal = window.renderAppDemo;
      window.renderAppDemo = function () {
        var enteringOrStayingInEcg = isEcgPage();
        if (persistentRoot) {
          getPortal().appendChild(persistentRoot);
          if (!enteringOrStayingInEcg) {
            window.__shbEcgActive = false;
            if (runtimeReady) {
              var knowledge = persistentRoot.querySelector('[data-tab="knowledge"]');
              if (knowledge) knowledge.click();
            }
          }
        }
        var result = renderOriginal.apply(this, arguments);
        if (isEcgPage()) placePersistentRoot();
        return result;
      };
      window.__SHBACE_ECG_RENDER_HOOK__ = true;
    }
    if (typeof window.navBack === 'function' && !window.__SHBACE_ECG_BACK_HOOK__) {
      navBackOriginal = window.navBack;
      window.navBack = function () {
        if (internalBack()) return;
        return navBackOriginal.apply(this, arguments);
      };
      window.__SHBACE_ECG_BACK_HOOK__ = true;
    }
  }

  if (typeof window.__shbRegisterPage !== 'function') return;
  window.__shbRegisterPage(ROUTE, routeMarkup, 'subjects');
  installNavigationHooks();
  createRoot();

  document.addEventListener('click', onClick, true);
  window.addEventListener('shbace-ecg-pack-progress', function (event) {
    var detail = event && event.detail || {};
    if (detail.status === 'verifying') lastDownloadPhase = 'verifying';
    else if (detail.downloading || detail.status === 'progress') lastDownloadPhase = 'downloading';
    refreshPackageUI(detail);
    refreshDrawerButton();
  });
  window.addEventListener('shbace-ecg-pack-result', function (event) {
    var detail = event && event.detail || {};
    if (detail.status === 'installed') {
      lastDownloadError = '';
      lastDownloadPhase = 'installed';
    } else if (detail.status === 'error') {
      lastDownloadError = String(detail.error || 'The ECG package download failed.');
      lastDownloadPhase = 'error';
      notify('The ECG package could not be installed: ' + lastDownloadError);
    }
    refreshPackageUI(detail);
    refreshDrawerButton();
  });
  ensureDrawerEntry();
  var drawerObserver = new MutationObserver(function () { ensureDrawerEntry(); });
  var drawerRoot = document.getElementById('drawer');
  if (drawerRoot) drawerObserver.observe(drawerRoot, {childList:true,subtree:true});
  if (typeof window.toggleDrawer === 'function' && !window.toggleDrawer.__shbEcgDrawerHook) {
    var previousToggle = window.toggleDrawer;
    var wrappedToggle = function () {
      var result = previousToggle.apply(this, arguments);
      ensureDrawerEntry();
      return result;
    };
    wrappedToggle.__shbEcgDrawerHook = true;
    window.toggleDrawer = wrappedToggle;
  }
  window.__SHBACE_ECG_LIBRARY__ = Object.freeze({
    version:'1.0.0',
    route:ROUTE,
    packageId:'ecg-complete',
    state:getState,
    refresh:function () { refreshPackageUI(); refreshDrawerButton(); },
    open:openPage,
    back:internalBack
  });
  setTimeout(ensureDrawerEntry, 0);
})();