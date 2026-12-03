/* SHBACE Medical — Chrome offline ECG / auscultation library packs.
 * Optional, independently cached browser packages. Never used by the native APK.
 * Existing student data, the app-shell cache and IndexedDB are deliberately untouched.
 */
(function () {
  'use strict';
  if (!window.__SHBACE_CHROME_PWA__ || window.Capacitor ||
      !window.caches || !window.crypto || !window.crypto.subtle ||
      typeof window.fetch !== 'function') return;
  if (window.__SHBACE_WEB_PACKS__) return;

  var OWNER = 'bdalslamabwsdt416-create';
  var REPO = 'Shbace_Medical';
  var REF = 'main';
  var ROOT = 'for ApK/android-content/';
  var CACHE_NAME = 'shbace-chrome-library-packs-v1';
  var STATE_KEY = 'shbace_chrome_library_pack_state_v1';
  var PACKS = {
    'ecg-complete': { kind:'ecg', system:'', path:ROOT + 'ecg/manifest.json' },
    'auscultation-heart': { kind:'auscultation', system:'heart', path:ROOT + 'auscultation/heart/manifest.json' },
    'auscultation-lung': { kind:'auscultation', system:'lung', path:ROOT + 'auscultation/lung/manifest.json' }
  };
  var active = Object.create(null);
  var manifests = Object.create(null);
  var cachePromise = null;

  function readStates() {
    try {
      var value = JSON.parse(localStorage.getItem(STATE_KEY) || '{}');
      return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    } catch (_) { return {}; }
  }
  function writeState(id, patch) {
    var states = readStates();
    var old = states[id] && typeof states[id] === 'object' ? states[id] : {};
    states[id] = Object.assign({}, old, patch, { updatedAt:Date.now() });
    try { localStorage.setItem(STATE_KEY, JSON.stringify(states)); } catch (_) {}
    return states[id];
  }
  function stateOf(id) {
    var saved = readStates()[id] || {};
    return {
      installed: saved.installed === true,
      downloading: !!active[id],
      downloadedBytes: Number(saved.downloadedBytes) || 0,
      totalBytes: Number(saved.totalBytes) || 0,
      packageBytes: Number(saved.totalBytes) || 0,
      version: String(saved.version || ''),
      error: String(saved.error || '')
    };
  }
  function eventName(id, stage) {
    return id === 'ecg-complete'
      ? 'shbace-ecg-pack-' + stage
      : 'shbace-auscultation-pack-' + stage;
  }
  function emit(id, stage, detail) {
    var payload = Object.assign({ packageId:id }, detail || {});
    var pack = PACKS[id];
    if (pack && pack.system) payload.system = pack.system;
    try { window.dispatchEvent(new CustomEvent(eventName(id, stage), { detail:payload })); } catch (_) {}
  }
  function encodedPath(path) {
    return String(path).split('/').map(encodeURIComponent).join('/');
  }
  function rawUrl(path) {
    return 'https://raw.githubusercontent.com/' + OWNER + '/' + REPO + '/' + REF + '/' + encodedPath(path);
  }
  function cacheUrl(id, path) {
    return new URL('/__shbace-library-cache/v1/' + encodeURIComponent(id) + '/' + encodedPath(path),
      window.location.origin).href;
  }
  function openCache() {
    if (!cachePromise) cachePromise = window.caches.open(CACHE_NAME);
    return cachePromise;
  }
  function hex(buffer) {
    return Array.prototype.map.call(new Uint8Array(buffer), function (value) {
      return value.toString(16).padStart(2, '0');
    }).join('');
  }
  async function sha256(bytes) {
    return hex(await window.crypto.subtle.digest('SHA-256', bytes));
  }
  function contentType(path) {
    var p = String(path || '').toLowerCase();
    if (p.endsWith('.json')) return 'application/json';
    if (p.endsWith('.jpg') || p.endsWith('.jpeg')) return 'image/jpeg';
    if (p.endsWith('.png')) return 'image/png';
    if (p.endsWith('.ogg')) return 'audio/ogg';
    if (p.endsWith('.mp3')) return 'audio/mpeg';
    if (p.endsWith('.html')) return 'text/html; charset=utf-8';
    return 'application/octet-stream';
  }
  function validManifest(id, manifest) {
    var pack = PACKS[id];
    if (!pack || !manifest || !Array.isArray(manifest.files) || !manifest.files.length) return false;
    if (id === 'ecg-complete' && (manifest.schema !== 'shbace-ecg-pack-v1' || manifest.packageId !== id)) return false;
    if (pack.kind === 'auscultation' &&
        (manifest.schema !== 'shbace-auscultation-pack-v1' || manifest.packageId !== id || manifest.system !== pack.system)) return false;
    if (Number(manifest.fileCount) !== manifest.files.length) return false;
    var total = 0;
    var seen = Object.create(null);
    for (var i = 0; i < manifest.files.length; i++) {
      var file = manifest.files[i];
      if (!file || typeof file.path !== 'string' || !file.path || file.path.charAt(0) === '/' ||
          file.path.split('/').some(function (part) { return !part || part === '.' || part === '..'; }) ||
          seen[file.path] || !Number.isSafeInteger(Number(file.bytes)) || Number(file.bytes) <= 0 ||
          Number(file.bytes) > 64 * 1024 * 1024 || !/^[a-f0-9]{64}$/i.test(String(file.sha256 || ''))) return false;
      seen[file.path] = true;
      total += Number(file.bytes);
    }
    return total === Number(manifest.totalBytes) && total > 0 && total <= 100 * 1024 * 1024;
  }
  async function getManifest(id, forceRefresh) {
    if (manifests[id] && !forceRefresh) return manifests[id];
    var pack = PACKS[id];
    if (!pack) throw new Error('Unknown offline library package.');
    var cache = await openCache();
    var cached = await cache.match(cacheUrl(id, '__manifest.json'));
    var cachedManifest = null;
    if (cached) {
      try {
        var parsed = await cached.json();
        if (validManifest(id, parsed)) cachedManifest = parsed;
      } catch (_) {}
    }
    if (!forceRefresh && cachedManifest) {
      manifests[id] = cachedManifest;
      return cachedManifest;
    }
    try {
      var response = await fetch(rawUrl(pack.path), { cache:'no-store', credentials:'omit' });
      if (!response.ok) throw new Error('The ' + id + ' package manifest could not be reached.');
      var manifest = await response.json();
      if (!validManifest(id, manifest)) throw new Error('The ' + id + ' package manifest failed validation.');
      await cache.put(cacheUrl(id, '__manifest.json'), new Response(JSON.stringify(manifest), {
        status:200, headers:{ 'Content-Type':'application/json' }
      }));
      manifests[id] = manifest;
      return manifest;
    } catch (error) {
      if (cachedManifest) {
        manifests[id] = cachedManifest;
        return cachedManifest;
      }
      throw error;
    }
  }
  async function cachedFileIsValid(cache, id, file) {
    var response = await cache.match(cacheUrl(id, file.path));
    if (!response) return false;
    try {
      var bytes = await response.arrayBuffer();
      return bytes.byteLength === Number(file.bytes) &&
        (await sha256(bytes)).toLowerCase() === String(file.sha256).toLowerCase();
    } catch (_) { return false; }
  }
  async function verifyCachedPackage(id) {
    var saved = readStates()[id];
    if (!saved || saved.installed !== true) return;
    try {
      var manifest = await getManifest(id, true);
      if (String(saved.version || '') !== String(manifest.version || '')) {
        writeState(id, { installed:false, error:'A newer library package is available. Download it to refresh the offline copy.' });
        return;
      }
      var cache = await openCache();
      for (var i = 0; i < manifest.files.length; i++) {
        if (!await cache.match(cacheUrl(id, manifest.files[i].path))) {
          writeState(id, { installed:false, error:'Some saved library files were cleared by the browser. Download the library again.' });
          return;
        }
      }
    } catch (_) {
      /* Keep a valid offline installation usable when a manifest check is temporarily unavailable. */
    }
  }
  async function downloadFile(cache, id, file, signal) {
    var key = cacheUrl(id, file.path);
    var cached = await cache.match(key);
    if (cached) {
      try {
        var oldBytes = await cached.arrayBuffer();
        if (oldBytes.byteLength === Number(file.bytes) &&
            (await sha256(oldBytes)).toLowerCase() === String(file.sha256).toLowerCase()) return false;
      } catch (_) {}
    }
    var response = await fetch(rawUrl(PACKS[id].path.replace(/manifest\.json$/, '') + file.path),
      { cache:'no-store', credentials:'omit', signal:signal });
    if (!response.ok) throw new Error('Could not download ' + file.path + ' (HTTP ' + response.status + ').');
    var bytes = await response.arrayBuffer();
    if (bytes.byteLength !== Number(file.bytes)) throw new Error('File-size verification failed for ' + file.path + '.');
    if ((await sha256(bytes)).toLowerCase() !== String(file.sha256).toLowerCase()) {
      throw new Error('SHA-256 verification failed for ' + file.path + '.');
    }
    await cache.put(key, new Response(bytes, {
      status:200,
      headers:{ 'Content-Type':contentType(file.path), 'Content-Length':String(bytes.byteLength) }
    }));
    return true;
  }
  async function runDownload(id) {
    var manifest, cache, downloaded = 0, total = 0, cursor = 0, firstError = null;
    try {
      manifest = await getManifest(id);
      cache = await openCache();
      total = Number(manifest.totalBytes) || 0;
      var files = manifest.files;
      for (var i = 0; i < files.length; i++) {
        if (await cachedFileIsValid(cache, id, files[i])) downloaded += Number(files[i].bytes);
      }
      writeState(id, { installed:false, downloading:true, downloadedBytes:downloaded,
        totalBytes:total, version:String(manifest.version || ''), error:'' });
      emit(id, 'progress', { status:'progress', downloading:true, downloadedBytes:downloaded, totalBytes:total });
      var workers = [];
      for (var w = 0; w < 3; w++) workers.push((async function () {
        while (!firstError) {
          var index = cursor++;
          if (index >= files.length) return;
          var file = files[index];
          try {
            if (await cachedFileIsValid(cache, id, file)) continue;
            await downloadFile(cache, id, file);
            downloaded += Number(file.bytes);
            writeState(id, { downloadedBytes:downloaded, totalBytes:total });
            emit(id, 'progress', { status:'progress', downloading:true, downloadedBytes:downloaded, totalBytes:total });
          } catch (error) {
            firstError = error;
            return;
          }
        }
      })());
      await Promise.all(workers);
      if (firstError) throw firstError;
      emit(id, 'progress', { status:'verifying', downloading:true, downloadedBytes:total, totalBytes:total });
      writeState(id, { installed:true, downloading:false, downloadedBytes:total, totalBytes:total,
        version:String(manifest.version || ''), error:'' });
      emit(id, 'result', { status:'installed', downloadedBytes:total, totalBytes:total });
    } catch (error) {
      var message = String(error && error.message || error || 'Unknown download error');
      writeState(id, { installed:false, downloading:false, downloadedBytes:downloaded,
        totalBytes:total, error:message });
      emit(id, 'result', { status:'error', error:message, downloadedBytes:downloaded, totalBytes:total });
    } finally {
      delete active[id];
    }
  }
  function startDownload(id) {
    if (!PACKS[id] || active[id]) return false;
    var state = stateOf(id);
    if (state.installed) return false;
    active[id] = true;
    writeState(id, { installed:false, downloading:true, error:'' });
    Promise.resolve().then(function () { return runDownload(id); });
    return true;
  }
  async function fetchAsset(id, path, options) {
    var manifest = await getManifest(id);
    var normalized = String(path || '').replace(/^\/+/, '');
    var bin = normalized.match(/^assets\/models\/([^/]+)\.bin$/);
    if (bin) {
      var prefix = 'assets/models/chunks/' + bin[1] + '.bin.part';
      var parts = manifest.files.filter(function (file) { return file.path.indexOf(prefix) === 0; })
        .sort(function (a, b) { return a.path.localeCompare(b.path); });
      if (!parts.length) return new Response('Model is not present in this package.', { status:404 });
      var cache = await openCache(), blobs = [];
      for (var i = 0; i < parts.length; i++) {
        if (options && options.signal && options.signal.aborted) throw new DOMException('Aborted', 'AbortError');
        var part = await cache.match(cacheUrl(id, parts[i].path));
        if (!part) return new Response('Offline model package is incomplete: ' + parts[i].path, { status:404 });
        blobs.push(await part.blob());
      }
      return new Response(new Blob(blobs, { type:'application/octet-stream' }), {
        status:200, headers:{ 'Content-Type':'application/octet-stream' }
      });
    }
    var file = manifest.files.find(function (entry) { return entry.path === normalized; });
    if (!file) return new Response('Asset is not part of the verified package.', { status:404 });
    var store = await openCache();
    var hit = await store.match(cacheUrl(id, normalized));
    if (!hit) return new Response('The offline library file is missing. Retry the package download.', { status:404 });
    return hit;
  }

  window.__SHBACE_WEB_PACKS__ = Object.freeze({
    version:1,
    state:stateOf,
    fetchAsset:fetchAsset,
    startDownload:startDownload,
    getEcgPackState:function () { return JSON.stringify(stateOf('ecg-complete')); },
    startEcgPackDownload:function () { return startDownload('ecg-complete'); },
    getAuscultationPackState:function (system) {
      return JSON.stringify(stateOf(system === 'lung' ? 'auscultation-lung' : 'auscultation-heart'));
    },
    startAuscultationPackDownload:function (system) {
      return startDownload(system === 'lung' ? 'auscultation-lung' : 'auscultation-heart');
    }
  });
  ['ecg-complete','auscultation-heart','auscultation-lung'].forEach(function (id) {
    verifyCachedPackage(id);
  });
})();