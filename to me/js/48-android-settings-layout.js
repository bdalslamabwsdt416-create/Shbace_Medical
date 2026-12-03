/* SHBACE Medical · Shared Settings Layout v1
 * Reuses the existing controls and preference stores on Chrome PWA and native APK.
 * APK installation UI remains restricted to the native Android host.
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
  function isChromePwa() {
    return !!(window.__SHBACE_CHROME_PWA__ && !window.Capacitor);
  }
  var IS_ANDROID_NATIVE = isAndroidNative();
  var IS_CHROME_PWA = isChromePwa();
  if (!IS_ANDROID_NATIVE && !IS_CHROME_PWA) return;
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
    { id: 'updates', title: 'Updates', description: IS_ANDROID_NATIVE
      ? 'Check for a new APK version and refresh learning content.'
      : 'Check for PWA updates and refresh learning content.' }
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
      '.shb-apk-update-card .shb-apk-download[hidden]{display:none!important}',
      '.shb-apk-update-card .shb-apk-progress{margin:10px 0 4px;padding:9px 10px;border:1px solid rgba(105,178,225,.22);border-radius:13px;background:rgba(7,25,45,.5)}',
      '.shb-apk-update-card .shb-apk-progress[hidden]{display:none!important}',
      '.shb-apk-update-card .shb-apk-progress-track{height:9px;overflow:hidden;border-radius:99px;background:rgba(100,130,160,.25)}',
      '.shb-apk-update-card .shb-apk-progress-fill{display:block;width:0;height:100%;border-radius:inherit;background:linear-gradient(90deg,#2f8bff,#52d4ff);transition:width .18s ease}',
      '.shb-apk-update-card .shb-apk-progress-label{display:flex;justify-content:space-between;gap:8px;margin-top:7px;font-size:10px;color:var(--muted,#91a9c2);font-variant-numeric:tabular-nums}',
      '.shb-apk-update-card .shb-apk-install{width:100%;min-height:44px;margin-top:8px}',
      '.shb-apk-update-card .shb-apk-install[hidden]{display:none!important}',
      '.phone.light .shb-apk-update-card .shb-apk-progress{background:rgba(235,246,255,.8);border-color:#d0e0ef}',
      '.phone.light .shb-apk-update-card .shb-apk-progress-label{color:#607891}',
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
      return match ? { name: match[1], code: Number(match[2]) } : null;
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

    /* The official API has confirmed the exact APK asset on this verified release.
       Build its canonical URL instead of depending on URL() or browser_download_url
       support in older Android System WebViews. */
    return 'https://github.com/bdalslamabwsdt416-create/Shbace_Medical/releases/download/' +
      String(tag) + '/app-release.apk';
  }

  function setApkStatus(card, message) {
    var status = card && card.querySelector('.shb-apk-status');
    if (status) status.textContent = String(message || '');
  }

  var apkDownloadPoller = null;
  function formatApkBytes(value) {
    var bytes = Math.max(0, Number(value) || 0);
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }
  function renderApkDownloadState(card, state) {
    var progress = card.querySelector('.shb-apk-progress');
    var fill = card.querySelector('.shb-apk-progress-fill');
    var percentLabel = card.querySelector('.shb-apk-progress-percent');
    var byteLabel = card.querySelector('.shb-apk-progress-bytes');
    var download = card.querySelector('[data-shb-apk-download]');
    var install = card.querySelector('[data-shb-apk-install]');
    if (!progress || !fill || !percentLabel || !byteLabel) return;
    progress.hidden = false;
    var received = Number(state.downloadedBytes) || 0;
    var total = Number(state.totalBytes) || 0;
    var known = total > 0;
    var percent = state.status === 'completed' ? 100 :
      (known ? Math.max(0, Math.min(99, Math.floor(received * 100 / total))) : 0);
    fill.style.width = percent + '%';
    progress.setAttribute('aria-valuenow', String(percent));
    progress.setAttribute('aria-valuetext', known ? percent + '%' : formatApkBytes(received) + ' downloaded');
    percentLabel.textContent = known ? percent + '%' : 'Downloading';
    byteLabel.textContent = known ? formatApkBytes(received) + ' / ' + formatApkBytes(total) : formatApkBytes(received);
    if (state.status === 'downloading') {
      if (download) { download.disabled = true; download.textContent = 'Downloading APK…'; }
      setApkStatus(card, 'Downloading the update securely inside SHBACE Medical. Keep the app open until it finishes.');
      return;
    }
    if (state.status === 'completed') {
      if (download) { download.hidden = true; download.disabled = false; download.textContent = 'Download APK update'; }
      if (install) install.hidden = false;
      setApkStatus(card, 'Download complete. Opening the Android installer…');
      if (card.getAttribute('data-shb-apk-install-attempted') !== '1') {
        card.setAttribute('data-shb-apk-install-attempted', '1');
        installDownloadedApk(card);
      }
      return;
    }
    if (state.status === 'failed') {
      if (download) { download.disabled = false; download.textContent = 'Retry APK download'; }
      setApkStatus(card, state.error || 'The APK download failed. Check the connection and retry.');
    }
  }
  // The Android installer is launched only after the private APK download is complete and verified.
  function installDownloadedApk(card) {
    var install = card.querySelector('[data-shb-apk-install]');
    try {
      var opened = window.ShbaceNative.installApkUpdate() === true;
      if (opened) {
        setApkStatus(card, 'Android package installer opened. Review the version and confirm installation there.');
      } else {
        var diagnostic = '';
        try {
          var rawState = window.ShbaceNative.getApkUpdateDownloadState();
          var installState = typeof rawState === 'string' ? JSON.parse(rawState) : rawState;
          diagnostic = installState && String(installState.error || '');
        } catch (ignored) {}
        if (diagnostic) {
          setApkStatus(card, diagnostic);
        } else {
          setApkStatus(card, 'Android needs permission to install updates from SHBACE Medical. Allow installs for this app, return here, then tap Install downloaded update.');
        }
        if (install) install.hidden = false;
      }
    } catch (error) {
      setApkStatus(card, 'The APK is downloaded, but Android could not open its installer. Tap Install downloaded update to retry.');
      if (install) install.hidden = false;
    }
  }
  function watchApkDownload(card) {
    if (apkDownloadPoller) window.clearInterval(apkDownloadPoller);
    apkDownloadPoller = window.setInterval(function () {
      if (!card || !card.isConnected) {
        window.clearInterval(apkDownloadPoller); apkDownloadPoller = null; return;
      }
      try {
        var raw = window.ShbaceNative.getApkUpdateDownloadState();
        var state = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (!state || typeof state !== 'object') throw new Error('Invalid native download status.');
        renderApkDownloadState(card, state);
        if (state.status === 'completed' || state.status === 'failed') {
          window.clearInterval(apkDownloadPoller); apkDownloadPoller = null;
        }
      } catch (error) {
        window.clearInterval(apkDownloadPoller); apkDownloadPoller = null;
        var download = card.querySelector('[data-shb-apk-download]');
        if (download) { download.disabled = false; download.textContent = 'Retry APK download'; }
        setApkStatus(card, 'Could not read APK download progress from Android. Reopen Settings and retry.');
      }
    }, 450);
  }
  function startApkDownload(card) {
    var url = card.getAttribute('data-shb-apk-download-url') || '';
    var download = card.querySelector('[data-shb-apk-download]');
    var install = card.querySelector('[data-shb-apk-install]');
    var progress = card.querySelector('.shb-apk-progress');
    if (!url || !window.ShbaceNative || typeof window.ShbaceNative.startApkUpdateDownload !== 'function') {
      setApkStatus(card, 'In-app APK download is not available in this installed build. Update the app using the current official method.');
      return;
    }
    if (download) { download.disabled = true; download.textContent = 'Starting download…'; }
    if (install) install.hidden = true;
    if (progress) progress.hidden = false;
    card.removeAttribute('data-shb-apk-install-attempted');
    try {
      var started = window.ShbaceNative.startApkUpdateDownload(url) === true;
      if (!started) throw new Error('Android could not start the download.');
      setApkStatus(card, 'Connecting to the official SHBACE release…');
      watchApkDownload(card);
    } catch (error) {
      if (download) { download.disabled = false; download.textContent = 'Retry APK download'; }
      setApkStatus(card, String(error && error.message || 'Could not start the APK download.'));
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
    var oldProgress = card.querySelector('.shb-apk-progress');
    var oldInstall = card.querySelector('[data-shb-apk-install]');
    if (oldProgress) oldProgress.hidden = true;
    if (oldInstall) oldInstall.hidden = true;
    card.removeAttribute('data-shb-apk-install-attempted');
    card.removeAttribute('data-shb-apk-download-url');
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
      var comparison = compareVersions(latest, current.name);
      if (comparison === null) throw new Error('Could not compare the installed and published app versions.');

      card.setAttribute('data-shb-apk-checked', '1');
      if (comparison <= 0) {
        setApkStatus(card, 'You are up to date. Installed version: ' + current.name +
          ' · Latest published version: ' + latest + '.');
        return;
      }

      var assetUrl = await resolveReleaseApkUrl(release, tag);
      if (!assetUrl) throw new Error('Version ' + latest + ' is published, but GitHub did not return the app-release.apk asset.');
      card.setAttribute('data-shb-apk-download-url', assetUrl);
      setApkStatus(card, 'New version available: ' + latest + '. Your installed version is ' + current.name + '.');
      download.hidden = false;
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
      description.textContent = 'Check and download the latest published Android APK without leaving the app.';
      var status = document.createElement('p');
      status.className = 'meta shb-apk-status';
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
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
      download.hidden = true;
      var progress = document.createElement('div');
      progress.className = 'shb-apk-progress';
      progress.hidden = true;
      progress.setAttribute('role', 'progressbar');
      progress.setAttribute('aria-label', 'APK download progress');
      progress.setAttribute('aria-valuemin', '0');
      progress.setAttribute('aria-valuemax', '100');
      progress.setAttribute('aria-valuenow', '0');
      var track = document.createElement('div');
      track.className = 'shb-apk-progress-track';
      var fill = document.createElement('span');
      fill.className = 'shb-apk-progress-fill';
      track.appendChild(fill);
      var progressLabel = document.createElement('div');
      progressLabel.className = 'shb-apk-progress-label';
      var percent = document.createElement('b');
      percent.className = 'shb-apk-progress-percent';
      percent.textContent = '0%';
      var bytes = document.createElement('span');
      bytes.className = 'shb-apk-progress-bytes';
      bytes.textContent = '0 B';
      progressLabel.appendChild(percent);
      progressLabel.appendChild(bytes);
      progress.appendChild(track);
      progress.appendChild(progressLabel);
      var install = document.createElement('button');
      install.type = 'button';
      install.className = 'btn primary shb-apk-install';
      install.textContent = 'Install downloaded update';
      install.setAttribute('data-shb-apk-install', '1');
      install.hidden = true;
      var note = document.createElement('p');
      note.className = 'meta shb-apk-note';
      note.textContent = 'The APK is downloaded inside SHBACE Medical. When it finishes, Android opens its system installation confirmation. The app never installs an update silently. Keep the same app installed to preserve your local study data.';
      card.appendChild(title);
      card.appendChild(description);
      card.appendChild(status);
      card.appendChild(check);
      card.appendChild(download);
      card.appendChild(progress);
      card.appendChild(install);
      card.appendChild(note);
      check.addEventListener('click', function () { checkForApkUpdate(card); });
      download.addEventListener('click', function () { startApkDownload(card); });
      install.addEventListener('click', function () { installDownloadedApk(card); });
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

    /* The shared splash preference and settings groups are available in Chrome and APK.
       Only native Android receives the APK download / install controls. */
    ensureStartupSplashSetting(state.zones.experience);
    if (IS_ANDROID_NATIVE) ensureAppUpdateCard(state.zones.updates);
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