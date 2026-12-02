/* SHBACE Medical · Android Settings Layout v1
 * Android APK only. Keeps every existing setting control and store intact;
 * this module only groups the existing DOM nodes into a predictable order.
 */
(function () {
  'use strict';

  function isAndroidNative() {
    try {
      return !!(window.Capacitor &&
        typeof window.Capacitor.getPlatform === 'function' &&
        window.Capacitor.getPlatform() === 'android' &&
        typeof window.Capacitor.isNativePlatform === 'function' &&
        window.Capacitor.isNativePlatform() &&
        window.ShbaceNative);
    } catch (e) { return false; }
  }
  if (!isAndroidNative()) return;
  if (window.__SHBACE_ANDROID_SETTINGS_LAYOUT_V1__) return;
  window.__SHBACE_ANDROID_SETTINGS_LAYOUT_V1__ = true;

  var ZONES = [
    { id: 'appearance', title: 'Appearance & voice', description: 'Theme, text size and question-reading voice.' },
    { id: 'notifications', title: 'Notifications', description: 'Choose which study events can notify you.' },
    { id: 'study', title: 'Study experience', description: 'Question tools and study-session behaviour.' },
    { id: 'reminders', title: 'Study reminders', description: 'Reminder settings connected to your study and exam plans.' },
    { id: 'experience', title: 'Onboarding', description: 'Control the welcome screens shown when the app starts.' },
    { id: 'data', title: 'Backup & restore', description: 'Export or restore student information saved on this device.' },
    { id: 'privacy', title: 'Privacy & data', description: 'Review the limited technical data used for basic app operation.' },
    { id: 'progress', title: 'Study progress', description: 'Manage answers and progress without removing your saved notes or bookmarks.' },
    { id: 'other', title: 'More settings', description: 'Other settings and controls remain available here.' },
    { id: 'updates', title: 'Updates', description: 'Check for a new APK version and refresh learning content.' }
  ];

  var SPLASH_ENABLED_KEY = 'shbace_startup_splash_enabled_v1';
  var queued = false;
  var observer = null;

  function injectStyles() {
    if (document.getElementById('shbAndroidSettingsLayoutStyles')) return;
    var style = document.createElement('style');
    style.id = 'shbAndroidSettingsLayoutStyles';
    style.textContent = [
      '.shb-settings-order.shb-android-settings-order{display:grid;gap:12px;margin-top:16px}',
      '.shb-android-settings-order>.shb-settings-section{min-width:0;padding:11px;border:1px solid rgba(100,165,220,.2);border-radius:16px;background:rgba(13,35,60,.18)}',
      '.shb-android-settings-order>.shb-settings-section>header{padding:0 2px}',
      '.shb-android-settings-order>.shb-settings-section>header h2{font-size:14px;line-height:1.35;margin:0 0 3px;font-weight:850}',
      '.shb-android-settings-order>.shb-settings-section>header p{font-size:10.5px;line-height:1.45;margin:0;color:var(--muted,#91a9c2)}',
      '.shb-android-settings-order .shb-settings-items{display:grid;gap:9px;margin-top:9px;min-width:0}',
      '.shb-android-settings-order .shb-settings-items>.card,.shb-android-settings-order .shb-settings-items>.u10-settings-card{margin:0!important;min-width:0}',
      '.shb-android-settings-order [data-shb-remote-check]{min-height:44px;font-weight:800}',
      '.shb-android-settings-order [data-shb-remote-check]:disabled{opacity:.65}',
      '.shb-android-settings-order .shb-remote-feedback{min-height:1.2em}',
      '.shb-apk-update-card .shb-apk-status{min-height:1.4em;font-size:11px;line-height:1.5}',
      '.shb-apk-update-card .shb-apk-download{width:100%;min-height:44px;margin-top:8px}',
      '.shb-apk-update-card .shb-apk-note{font-size:10px;line-height:1.5;color:var(--muted,#91a9c2)}',
      '.shb-apk-update-card .shb-apk-download[hidden],.shb-apk-update-card .shb-apk-cancel[hidden],.shb-apk-progress[hidden]{display:none!important}',
      '.shb-apk-progress{margin:10px 0 4px;padding:11px 12px;border:1px solid rgba(82,162,230,.24);border-radius:13px;background:rgba(10,31,58,.38)}',
      '.shb-apk-progress-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px;font-size:11px;font-weight:800;color:#dcecff}',
      '.shb-apk-progress-head b{font-variant-numeric:tabular-nums;color:#83d9ff}',
      '.shb-apk-progress progress{display:block;width:100%;height:9px;border:0;border-radius:999px;overflow:hidden;appearance:none;-webkit-appearance:none;background:rgba(125,160,195,.2)}',
      '.shb-apk-progress progress::-webkit-progress-bar{background:rgba(125,160,195,.2);border-radius:999px}',
      '.shb-apk-progress progress::-webkit-progress-value{background:linear-gradient(90deg,#168cff,#36d8ff);border-radius:999px;box-shadow:0 0 12px rgba(45,171,255,.45)}',
      '.shb-apk-progress progress::-moz-progress-bar{background:linear-gradient(90deg,#168cff,#36d8ff);border-radius:999px}',
      '.shb-apk-progress .shb-apk-bytes{display:block;margin-top:7px;font-size:10px;color:var(--muted,#91a9c2);font-variant-numeric:tabular-nums}',
      '.shb-apk-update-card .shb-apk-cancel{width:100%;margin-top:7px;min-height:38px;font-size:11px}',
      '.phone.light .shb-apk-progress{background:#f0f6fc;border-color:#cfe0ee}',
      '.phone.light .shb-apk-progress-head{color:#193b5c}',
      '.phone.light .shb-apk-progress .shb-apk-bytes{color:#607891}',
      '.shb-apk-update-card .shb-apk-download[disabled]{opacity:.65;cursor:wait}',
      '.shb-apk-update-card .shb-apk-download[hidden]{display:none!important}',
      '.shb-startup-splash-setting .shb-startup-splash-row{display:flex;align-items:center;justify-content:space-between;gap:12px}',
      '.shb-startup-splash-setting .shb-startup-splash-copy{min-width:0;flex:1}',
      '.shb-startup-splash-setting h3{margin:0 0 5px;font-size:14px;font-weight:850}',
      '.shb-startup-splash-setting .shb-startup-splash-copy p{margin:0;font-size:11px;line-height:1.5;color:var(--muted,#91a9c2)}',
      '.shb-startup-splash-setting .shb-splash-toggle{display:inline-flex;align-items:center;gap:8px;flex:0 0 auto;min-height:44px;padding:5px 9px;border:1px solid rgba(105,178,225,.28);border-radius:999px;background:rgba(15,44,72,.55);color:#eaf5ff;font:800 11px system-ui;cursor:pointer}',
      '.shb-startup-splash-setting .shb-splash-track{position:relative;width:38px;height:22px;border-radius:999px;background:#52667a;transition:background .2s ease}',
      '.shb-startup-splash-setting .shb-splash-track:after{content:"";position:absolute;left:3px;top:3px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 3px #0005;transition:transform .2s ease}',
      '.shb-startup-splash-setting .shb-splash-toggle[aria-checked="true"] .shb-splash-track{background:#1687c7}',
      '.shb-startup-splash-setting .shb-splash-toggle[aria-checked="true"] .shb-splash-track:after{transform:translateX(16px)}',
      '.shb-startup-splash-setting .shb-splash-state{min-width:25px;text-align:center;letter-spacing:.04em}',
      '.shb-startup-splash-setting .shb-splash-status{margin:9px 0 0;font-size:10px;line-height:1.5;color:var(--muted,#91a9c2)}',
      '.phone.light .shb-startup-splash-setting .shb-startup-splash-copy p,.phone.light .shb-startup-splash-setting .shb-splash-status{color:#607891}',
      '.phone.light .shb-startup-splash-setting .shb-splash-toggle{background:#e9f4fc;color:#183b57;border-color:#c5dced}',
      '.phone.light .shb-apk-update-card .shb-apk-note{color:#607891}',
      '.phone.light .shb-android-settings-order>.shb-settings-section{background:rgba(235,246,255,.65);border-color:#d0e0ef}',
      '.phone.light .shb-android-settings-order>.shb-settings-section>header p{color:#607891}',
      '@media(max-width:360px){.shb-android-settings-order>.shb-settings-section{padding:9px;border-radius:14px}}'
    ].join('');
    document.head.appendChild(style);
  }

  function startupSplashIsEnabled() { try { return localStorage.getItem(SPLASH_ENABLED_KEY) !== '0'; } catch (e) { return true; } }
  function syncStartupSplashSetting(card) {
    if (!card) return;
    var enabled = startupSplashIsEnabled(), button = card.querySelector('[data-shb-splash-toggle]');
    var state = card.querySelector('.shb-splash-state'), status = card.querySelector('.shb-splash-status');
    var checked = String(enabled), label = enabled ? 'Startup splash on' : 'Startup splash off';
    var stateText = enabled ? 'ON' : 'OFF';
    var statusText = enabled ? 'The branded splash appears when the app opens.' : 'The splash is skipped. A short SHBACE transition opens Home on the next launch.';
    if (button) {
      if (button.getAttribute('aria-checked') !== checked) button.setAttribute('aria-checked', checked);
      if (button.getAttribute('aria-label') !== label) button.setAttribute('aria-label', label);
    }
    if (state && state.textContent !== stateText) state.textContent = stateText;
    if (status && status.textContent !== statusText) status.textContent = statusText;
  }
  function ensureStartupSplashSetting(zone) {
    if (!zone) return;
    var items = zone.querySelector('.shb-settings-items'); if (!items) return;
    var card = items.querySelector('.shb-startup-splash-setting');
    if (!card) {
      card = document.createElement('section'); card.className = 'card setcard shb-startup-splash-setting';
      card.innerHTML = '<div class="shb-startup-splash-row"><div class="shb-startup-splash-copy"><h3>Startup splash</h3><p>Show the branded welcome animation before entering the app.</p></div><button type="button" class="shb-splash-toggle" role="switch" aria-checked="true" data-shb-splash-toggle><span class="shb-splash-track" aria-hidden="true"></span><span class="shb-splash-state">ON</span></button></div><p class="shb-splash-status" role="status" aria-live="polite"></p>';
      var button = card.querySelector('[data-shb-splash-toggle]');
      if (button) button.addEventListener('click', function () {
        var next = !startupSplashIsEnabled(); try { localStorage.setItem(SPLASH_ENABLED_KEY, next ? '1' : '0'); } catch (e) {}
        syncStartupSplashSetting(card);
      });
      items.appendChild(card);
    }
    syncStartupSplashSetting(card);
  }

  function settingsRoot() {
    var root = document.querySelector('#phoneContent .rs');
    var heading = root && root.querySelector('h1');
    return root && heading && /^settings$/i.test((heading.textContent || '').trim()) ? root : null;
  }

  function isSettingItem(node) {
    return !!(node && node.nodeType === 1 &&
      (node.id === 'bkFile' ||
       node.classList.contains('setcard') ||
       node.classList.contains('u10-settings-card')));
  }

  function itemHeading(node) {
    var heading = node.querySelector('h3');
    return String(heading ? heading.textContent : '').replace(/\s+/g, ' ').trim().toLowerCase();
  }

  function categoryFor(node) {
    if (node.classList.contains('shb-startup-splash-setting')) return 'experience';
    if (node.id === 'bkFile') return 'data';
    if (node.classList.contains('shb-privacy-card')) return 'privacy';
    if (node.classList.contains('shb-remote-settings') || node.classList.contains('shb-apk-update-card')) return 'updates';
    if (node.classList.contains('u10-settings-card')) return 'notifications';
    if (node.id === 'shbUnifiedVoiceSettings') return 'appearance';
    if (node.id === 'shbAndroidSettings') return 'study';

    var heading = itemHeading(node);
    if (heading === 'appearance' || heading === 'question voice' || heading.indexOf('appearance') >= 0) return 'appearance';
    if (heading === 'onboarding' || heading.indexOf('onboarding') >= 0) return 'experience';
    if (heading.indexOf('notification') >= 0) return 'notifications';
    if (heading === 'study experience') return 'study';
    if (heading === 'study reminders') return 'reminders';
    if (heading.indexOf('student data backup') >= 0 || heading.indexOf('backup') >= 0 || heading.indexOf('restore') >= 0) return 'data';
    if (heading.indexOf('study progress') >= 0 || heading.indexOf('progress management') >= 0) return 'progress';
    if (heading.indexOf('learning content') >= 0 || heading.indexOf('update') >= 0) return 'updates';
    return 'other';
  }

  function makeZone(order, spec) {
    var zone = document.createElement('section');
    zone.className = 'shb-settings-section';
    zone.setAttribute('data-shb-settings-zone', spec.id);
    var header = document.createElement('header');
    var title = document.createElement('h2');
    title.textContent = spec.title;
    var description = document.createElement('p');
    description.textContent = spec.description;
    var items = document.createElement('div');
    items.className = 'shb-settings-items';
    items.setAttribute('data-shb-settings-items', spec.id);
    header.appendChild(title);
    header.appendChild(description);
    zone.appendChild(header);
    zone.appendChild(items);
    order.appendChild(zone);
    return zone;
  }

  function ensureZones(root) {
    var order = null;
    Array.prototype.forEach.call(root.children, function (child) {
      if (child.classList && child.classList.contains('shb-settings-order')) order = child;
    });
    if (!order) {
      order = document.createElement('div');
      order.className = 'shb-settings-order';
      root.appendChild(order);
    }
    order.classList.add('shb-android-settings-order');

    var zones = Object.create(null);
    ZONES.forEach(function (spec) {
      var found = null;
      Array.prototype.forEach.call(order.children, function (child) {
        if (child.getAttribute && child.getAttribute('data-shb-settings-zone') === spec.id) found = child;
      });
      zones[spec.id] = found || makeZone(order, spec);
    });

    /* Keep the section order deterministic even if another extension created some zones first. */
    ZONES.forEach(function (spec, index) {
      var zone = zones[spec.id];
      var current = order.children[index] || null;
      if (current !== zone) order.insertBefore(zone, current);
    });
    return { order: order, zones: zones };
  }

  function collectItems(root, order) {
    var items = [];
    var seen = new Set();
    function addFrom(container) {
      Array.prototype.forEach.call(container.children, function (child) {
        if (isSettingItem(child) && !seen.has(child)) {
          seen.add(child);
          items.push(child);
        }
      });
    }
    addFrom(root);
    Array.prototype.forEach.call(order.querySelectorAll('.shb-settings-items'), addFrom);
    return items;
  }

  function installedApkVersion() {
    try {
      var info = String(window.ShbaceNative.getDeviceInfo() || '');
      var match = info.match(/(?:^|\n)Version:\s*([0-9]+\.[0-9]+\.[0-9]+)\s*\((\d+)\)/);
      if (!match) return null;
      var revision = info.match(/(?:^|\n)Updater revision:\s*([0-9]+(?:\.[0-9]+)*)/);
      return { name: match[1], code: Number(match[2]), revision: revision ? revision[1] : '0' };
    } catch (e) { return null; }
  }

  function versionParts(value) {
    var match = String(value || '').match(/^(\d+)\.(\d+)\.(\d+)$/);
    return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : null;
  }

  function compareVersions(a, b) {
    var aa = versionParts(a), bb = versionParts(b);
    if (!aa || !bb) return null;
    for (var i = 0; i < 3; i++) {
      if (aa[i] > bb[i]) return 1;
      if (aa[i] < bb[i]) return -1;
    }
    return 0;
  }

  function compareRevisions(a, b) {
    var aa = String(a || '0').split('.').map(Number);
    var bb = String(b || '0').split('.').map(Number);
    var count = Math.max(aa.length, bb.length);
    for (var i = 0; i < count; i++) {
      var av = Number.isFinite(aa[i]) ? aa[i] : 0;
      var bv = Number.isFinite(bb[i]) ? bb[i] : 0;
      if (av > bv) return 1;
      if (av < bv) return -1;
    }
    return 0;
  }

  function findReleaseApkAsset(assets) {
    if (!Array.isArray(assets)) return null;
    for (var i = 0; i < assets.length; i++) {
      var asset = assets[i];
      if (asset && asset.name === 'app-release.apk' &&
          (!asset.state || asset.state === 'uploaded') &&
          (typeof asset.size !== 'number' || asset.size > 0)) return asset;
    }
    return null;
  }

  async function resolveReleaseApkUrl(release, tag) {
    var asset = findReleaseApkAsset(release && release.assets);
    if (!asset && release && typeof release.assets_url === 'string' &&
        release.assets_url === 'https://api.github.com/repos/bdalslamabwsdt416-create/Shbace_Medical/releases/' +
          String(release.id || '') + '/assets') {
      var assetsResponse = await fetch(release.assets_url, {
        method: 'GET',
        mode: 'cors',
        cache: 'no-store',
        headers: { 'Accept': 'application/vnd.github+json' }
      });
      if (assetsResponse.ok) {
        var listedAssets = await assetsResponse.json();
        asset = findReleaseApkAsset(listedAssets);
      }
    }
    if (!asset) return '';
    return 'https://github.com/bdalslamabwsdt416-create/Shbace_Medical/releases/download/' +
      String(tag) + '/app-release.apk';
  }

  function setApkStatus(card, message) {
    var status = card && card.querySelector('.shb-apk-status');
    if (status) status.textContent = String(message || '');
  }

  function formatApkBytes(value) {
    var bytes = Math.max(0, Number(value) || 0);
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function renderApkDownloadState(card, state) {
    if (!card || !state) return;
    var button = card.querySelector('[data-shb-apk-download]');
    var cancel = card.querySelector('[data-shb-apk-cancel]');
    var progressWrap = card.querySelector('.shb-apk-progress');
    var progress = card.querySelector('[data-shb-apk-progress]');
    var percentNode = card.querySelector('[data-shb-apk-percent]');
    var bytesNode = card.querySelector('[data-shb-apk-bytes]');
    var status = String(state.status || 'idle');
    var installState = String(state.installState || 'idle');
    var downloaded = Math.max(0, Number(state.downloaded) || 0);
    var total = Number(state.total);
    var knownTotal = Number.isFinite(total) && total > 0;
    var percent = knownTotal ? Math.max(0, Math.min(100, Number(state.percent) >= 0 ? Number(state.percent) : downloaded * 100 / total)) : -1;
    var isBusy = status === 'pending' || status === 'running';
    var hasFile = state.hasFile === true || status === 'success';
    var showProgress = isBusy || status === 'paused' || status === 'cancelled' || status === 'success';

    if (progressWrap) progressWrap.hidden = !showProgress;
    if (progress) {
      if (knownTotal) {
        progress.max = 100;
        progress.value = status === 'success' ? 100 : percent;
      } else {
        progress.removeAttribute('value');
      }
    }
    if (percentNode) percentNode.textContent = status === 'success' ? '100%' : (percent >= 0 ? Math.floor(percent) + '%' : '—');
    if (bytesNode) bytesNode.textContent = knownTotal
      ? formatApkBytes(downloaded) + ' of ' + formatApkBytes(total)
      : formatApkBytes(downloaded) + ' downloaded';

    if (button) {
      button.hidden = !(hasFile || card.getAttribute('data-shb-apk-download-url'));
      button.disabled = isBusy || installState === 'awaiting_user' || installState === 'preparing';
      if (installState === 'awaiting_user') {
        button.textContent = 'Waiting for Android confirmation…';
        button.setAttribute('data-shb-apk-mode', 'install');
      } else if (installState === 'preparing') {
        button.textContent = 'Preparing installer…';
        button.setAttribute('data-shb-apk-mode', 'install');
      } else if (hasFile) {
        button.textContent = 'Install update';
        button.setAttribute('data-shb-apk-mode', 'install');
        button.disabled = false;
      } else if (isBusy) {
        button.textContent = 'Downloading…';
        button.setAttribute('data-shb-apk-mode', 'download');
      } else if (status === 'paused' || status === 'cancelled') {
        button.textContent = 'Resume download';
        button.setAttribute('data-shb-apk-mode', 'download');
        button.disabled = false;
      } else if (status === 'failed') {
        button.textContent = 'Retry download';
        button.setAttribute('data-shb-apk-mode', 'download');
        button.disabled = false;
      } else {
        button.textContent = 'Download APK update';
        button.setAttribute('data-shb-apk-mode', 'download');
        button.disabled = false;
      }
    }
    if (cancel) cancel.hidden = !isBusy;
    if (status === 'running' || status === 'pending') {
      setApkStatus(card, 'Downloading the update securely inside SHBACE Medical…');
    } else if (status === 'success' && installState !== 'installed') {
      setApkStatus(card, 'Download complete. The APK is ready to install.');
    } else if (status === 'installed' || installState === 'installed') {
      setApkStatus(card, 'The update has been installed.');
    } else if (status === 'paused') {
      setApkStatus(card, 'The download was paused. Resume it to continue from the saved partial file.');
    } else if (status === 'cancelled') {
      setApkStatus(card, 'Download cancelled. You can resume it.');
    } else if (status === 'failed') {
      setApkStatus(card, state.reason || 'Download failed. Check your connection and retry.');
    } else if (installState === 'awaiting_user') {
      setApkStatus(card, 'Android is showing its installation confirmation. Complete that prompt to update SHBACE.');
    } else if (installState === 'failed') {
      setApkStatus(card, state.reason || 'Android did not complete the installation. Tap Install update to retry.');
    }
  }

  function stopApkDownloadPolling(card) {
    if (card && card.__shbApkPollTimer) {
      window.clearTimeout(card.__shbApkPollTimer);
      card.__shbApkPollTimer = null;
    }
  }

  function pollApkDownload(card) {
    if (!card || card.__shbApkPollTimer) return;
    function tick() {
      card.__shbApkPollTimer = null;
      if (!card.isConnected) return;
      var state = null;
      try { state = JSON.parse(window.ShbaceNative.getApkUpdateDownloadStatus() || '{}'); }
      catch (e) {
        setApkStatus(card, 'Could not read the native download status. Reopen Settings and check again.');
        return;
      }
      renderApkDownloadState(card, state);
      var keepPolling = state.status === 'pending' || state.status === 'running' ||
        state.installState === 'preparing' || state.installState === 'awaiting_user';
      if (keepPolling) card.__shbApkPollTimer = window.setTimeout(tick, 800);
    }
    tick();
  }

  function handleApkInstallResult(card, result) {
    if (result === 'permission') {
      setApkStatus(card, 'Allow SHBACE Medical to install unknown apps in Android Settings, return here, then tap Install update again.');
    } else if (result === 'started' || result === 'awaiting_confirmation') {
      setApkStatus(card, 'Android is preparing the official installation confirmation…');
      pollApkDownload(card);
    } else if (result === 'not_downloaded') {
      setApkStatus(card, 'Download the APK before installing it.');
    } else if (result === 'older_version') {
      setApkStatus(card, 'Android rejected an older version. Your installed app was not changed.');
    } else if (result === 'invalid_signature') {
      setApkStatus(card, 'The downloaded APK signature did not match the official SHBACE release. Installation was blocked.');
    } else if (result === 'invalid_package' || result === 'invalid_apk') {
      setApkStatus(card, 'The downloaded file is not a valid SHBACE Medical APK.');
    } else if (result === 'busy') {
      setApkStatus(card, 'The installer is already preparing this update.');
    } else {
      setApkStatus(card, 'Could not start Android installation. Check the installation permission and retry.');
    }
  }

  async function checkForApkUpdate(card) {
    var check = card.querySelector('[data-shb-apk-check]');
    var download = card.querySelector('[data-shb-apk-download]');
    var current = installedApkVersion();
    if (!current) {
      setApkStatus(card, 'Could not read the installed APK version from Android.');
      return;
    }
    if (!navigator.onLine) {
      setApkStatus(card, 'Connect to the internet to check for a published APK update.');
      return;
    }

    check.disabled = true;
    check.textContent = 'Checking…';
    download.hidden = true;
    card.removeAttribute('data-shb-apk-download-url');
    stopApkDownloadPolling(card);
    setApkStatus(card, 'Installed version: ' + current.name + '. Checking GitHub Releases…');

    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timeout = window.setTimeout(function () {
      if (controller) controller.abort();
    }, 15000);

    try {
      var response = await fetch('https://api.github.com/repos/bdalslamabwsdt416-create/Shbace_Medical/releases/latest', {
        method: 'GET',
        mode: 'cors',
        cache: 'no-store',
        headers: { 'Accept': 'application/vnd.github+json' },
        signal: controller ? controller.signal : undefined
      });
      if (!response.ok) {
        throw new Error(response.status === 404 ? 'No published Android APK release was found yet.' :
          'GitHub release check failed (HTTP ' + response.status + ').');
      }
      var release = await response.json();
      if (!release || release.draft || release.prerelease) throw new Error('The latest GitHub release is not a public stable release.');
      var tag = String(release.tag_name || '');
      var match = tag.match(/^android-v(\d+\.\d+\.\d+)$/);
      if (!match) throw new Error('The latest release does not contain a valid SHBACE Android version tag.');
      var latest = match[1];
      var releaseBody = String(release.body || '').replace(/\\n/g, '\n');
      var revisionMatch = releaseBody.match(/^\s*SHBACE_UPDATE_REVISION=([0-9]+(?:\.[0-9]+)*)\s*$/m);
      var latestRevision = revisionMatch ? revisionMatch[1] : '0';
      var comparison = compareVersions(latest, current.name);
      if (comparison === null) throw new Error('Could not compare the installed and published app versions.');
      var sameVersionRevisionComparison = compareRevisions(latestRevision, current.revision);
      var hasUpdate = comparison > 0 || (comparison === 0 && sameVersionRevisionComparison > 0);

      card.setAttribute('data-shb-apk-checked', '1');
      if (!hasUpdate) {
        setApkStatus(card, 'You are up to date. Installed version: ' + current.name +
          ' · Latest published version: ' + latest + '.');
        return;
      }

      var assetUrl = await resolveReleaseApkUrl(release, tag);
      if (!assetUrl) throw new Error('Version ' + latest + ' is published, but GitHub did not return the app-release.apk asset.');
      card.setAttribute('data-shb-apk-download-url', assetUrl);
      card.setAttribute('data-shb-apk-download-revision', latestRevision);
      setApkStatus(card, 'New app update available: ' + latest + '. Your installed version is ' + current.name + '.');
      download.hidden = false;
      pollApkDownload(card);
    } catch (error) {
      var message = error && error.name === 'AbortError' ? 'The update check timed out. Please try again.' :
        String(error && error.message || 'The APK update check failed.');
      setApkStatus(card, message);
    } finally {
      window.clearTimeout(timeout);
      check.disabled = false;
      check.textContent = 'Check for update';
    }
  }

  function ensureAppUpdateCard(updateZone) {
    var items = updateZone.querySelector('.shb-settings-items');
    if (!items) return;
    var card = items.querySelector('.shb-apk-update-card');
    if (!card) {
      card = document.createElement('section');
      card.className = 'card setcard shb-apk-update-card';
      var title = document.createElement('h3');
      title.textContent = 'SHBACE Medical app';
      var description = document.createElement('p');
      description.className = 'meta';
      description.textContent = 'Check and install the latest SHBACE Android app update.';
      var status = document.createElement('p');
      status.className = 'meta shb-apk-status';
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      var progressWrap = document.createElement('div');
      progressWrap.className = 'shb-apk-progress';
      progressWrap.hidden = true;
      progressWrap.innerHTML = '<div class="shb-apk-progress-head"><span>APK download</span><b data-shb-apk-percent>0%</b></div><progress max="100" value="0" data-shb-apk-progress aria-label="APK download progress"></progress><small class="shb-apk-bytes" data-shb-apk-bytes>0 B</small>';
      var check = document.createElement('button');
      check.type = 'button';
      check.className = 'btn primary block';
      check.textContent = 'Check for update';
      check.setAttribute('data-shb-apk-check', '1');
      var download = document.createElement('button');
      download.type = 'button';
      download.className = 'btn shb-apk-download';
      download.textContent = 'Download APK update';
      download.setAttribute('data-shb-apk-download', '1');
      download.setAttribute('data-shb-apk-mode', 'download');
      download.hidden = true;
      var cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.className = 'btn shb-apk-cancel';
      cancel.textContent = 'Cancel download';
      cancel.setAttribute('data-shb-apk-cancel', '1');
      cancel.hidden = true;
      var note = document.createElement('p');
      note.className = 'meta shb-apk-note';
      note.textContent = 'The APK downloads inside SHBACE with a live progress bar. Android then shows its official installation confirmation. Your saved answers, notes and study progress stay in place.';
      card.appendChild(title);
      card.appendChild(description);
      card.appendChild(status);
      card.appendChild(progressWrap);
      card.appendChild(check);
      card.appendChild(download);
      card.appendChild(cancel);
      card.appendChild(note);
      check.addEventListener('click', function () { checkForApkUpdate(card); });
      download.addEventListener('click', function () {
        var mode = download.getAttribute('data-shb-apk-mode') || 'download';
        if (mode === 'install') {
          var result = 'failed';
          try { result = String(window.ShbaceNative.installApkUpdate() || 'failed'); } catch (e) {}
          handleApkInstallResult(card, result);
          pollApkDownload(card);
          return;
        }
        var url = card.getAttribute('data-shb-apk-download-url') || '';
        if (!url) {
          setApkStatus(card, 'Check for an update first so SHBACE can verify the official APK release.');
          return;
        }
        if (!navigator.onLine) {
          setApkStatus(card, 'Connect to the internet to download the app update.');
          return;
        }
        var started = false;
        try { started = window.ShbaceNative.startApkUpdateDownload(url) === true; } catch (e) {}
        if (!started) {
          setApkStatus(card, 'Could not start the in-app download. Check the connection and try again.');
        }
        pollApkDownload(card);
      });
      cancel.addEventListener('click', function () {
        try { window.ShbaceNative.cancelApkUpdateDownload(); } catch (e) {}
        setApkStatus(card, 'Cancelling the download…');
        pollApkDownload(card);
      });
    }
    if (items.lastElementChild !== card) items.appendChild(card);
    var current = installedApkVersion();
    var statusNode = card.querySelector('.shb-apk-status');
    if (current && !card.getAttribute('data-shb-apk-checked')) {
      statusNode.textContent = 'Installed version: ' + current.name + ' (build ' + current.code + ').';
    }
  }

  function organizeSettings() {
    var root = settingsRoot();
    if (!root) return;
    injectStyles();

    var state = ensureZones(root);
    var items = collectItems(root, state.order);
    items.forEach(function (item) {
      var category = categoryFor(item);
      var zone = state.zones[category] || state.zones.other;
      var target = zone.querySelector('.shb-settings-items');
      if (target && item.parentNode !== target) target.appendChild(item);
    });

    /* The APK release checker is the last card in Settings; content updates remain alongside it. */
    ensureStartupSplashSetting(state.zones.experience);
    ensureAppUpdateCard(state.zones.updates);
    var contentCard = state.zones.updates.querySelector('.shb-remote-settings');
    var contentButton = contentCard && contentCard.querySelector('[data-shb-remote-check]');
    if (contentButton && !contentButton.disabled) contentButton.textContent = 'Check learning content';
  }

  function queueOrganization() {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(function () {
      queued = false;
      try { organizeSettings(); }
      catch (error) { console.warn('Android Settings layout skipped:', error); }
    });
  }

  function installObserver() {
    var host = document.getElementById('phoneContent');
    if (!host || observer || typeof MutationObserver !== 'function') return;
    observer = new MutationObserver(queueOrganization);
    observer.observe(host, { childList: true, subtree: true });
  }

  var originalRender = window.renderAppDemo;
  if (typeof originalRender === 'function' && !window.__SHBACE_ANDROID_SETTINGS_RENDER_HOOK__) {
    window.__SHBACE_ANDROID_SETTINGS_RENDER_HOOK__ = true;
    window.renderAppDemo = function () {
      var result = originalRender.apply(this, arguments);
      queueOrganization();
      return result;
    };
  }

  installObserver();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      installObserver();
      queueOrganization();
    }, { once: true });
  } else {
    queueOrganization();
  }
})();