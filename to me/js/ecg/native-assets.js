/* Android-only offline ECG package adapter.
 * Executable ECG code is APK-bundled; this adapter reads only verified package data/media.
 */
(function () {
  'use strict';
  var native = window.ShbaceNative;
  var CHUNK_BYTES = 256 * 1024;
  var IMAGE_PATHS = [
    'assets/ecg-cases/college-case-83.jpg','assets/ecg-cases/college-case-84.jpg',
    'assets/ecg-cases/college-case-85.jpg','assets/ecg-cases/college-case-86.jpg',
    'assets/ecg-cases/drill-af.jpg','assets/ecg-cases/drill-av-block-1st.jpg',
    'assets/ecg-cases/drill-av-block-complete.jpg','assets/ecg-cases/drill-av-block-mobitz1.jpg',
    'assets/ecg-cases/drill-av-block-mobitz2.jpg','assets/ecg-cases/drill-pac.jpg',
    'assets/ecg-cases/drill-pvc.jpg','assets/ecg-cases/drill-sinus-bradycardia.jpg',
    'assets/ecg-cases/drill-sinus-tachycardia.jpg','assets/ecg-cases/drill-torsades.jpg',
    'assets/ecg-cases/drill-vf.jpg','assets/ecg-cases/drill-vt.jpg'
  ];
  var imageUrls = Object.create(null), prepared = false, preparePromise = null;

  function abortError() {
    try { return new DOMException('The operation was aborted.', 'AbortError'); }
    catch (_) { var e = new Error('The operation was aborted.'); e.name = 'AbortError'; return e; }
  }
  function decodeBase64(value) {
    var binary = atob(value), out = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
    return out;
  }
  function normalizeAssetPath(url) {
    var parsed, path;
    try {
      parsed = new URL(String(url), document.baseURI);
      path = decodeURIComponent(parsed.pathname || '');
    } catch (_) { return ''; }
    var marker = path.indexOf('/assets/');
    if (marker >= 0) path = path.slice(marker + 1);
    else if (path.indexOf('assets/') === 0) path = path;
    else return '';
    path = path.replace(/^\/+/, '').replace(/\\/g, '/');
    if (path.indexOf('\\') >= 0 || path.indexOf(':') >= 0 ||
        path.indexOf('?') >= 0 || path.indexOf('#') >= 0 || path.indexOf('%') >= 0 ||
        /[\u0000-\u001f]/.test(path)) return '';
    if (path.indexOf('assets/models/') !== 0 && path.indexOf('assets/ecg-cases/') !== 0) return '';
    if (path.split('/').some(function (part) { return !part || part === '.' || part === '..'; })) return '';
    return path;
  }
  async function readInstalledFile(path, signal) {
    if (!native || typeof native.getEcgFileSize !== 'function' ||
        typeof native.readEcgFileBase64Chunk !== 'function') {
      throw new Error('The Android offline ECG storage bridge is unavailable.');
    }
    if (signal && signal.aborted) throw abortError();
    var size = Number(native.getEcgFileSize(path));
    if (!Number.isSafeInteger(size) || size < 0) throw new Error('ECG package file is not installed: ' + path);
    if (size > 32 * 1024 * 1024) throw new Error('ECG package file exceeds the allowed size.');
    var output = new Uint8Array(size), offset = 0;
    while (offset < size) {
      if (signal && signal.aborted) throw abortError();
      var wanted = Math.min(CHUNK_BYTES, size - offset);
      var encoded = native.readEcgFileBase64Chunk(path, offset, wanted);
      if (typeof encoded !== 'string' || !encoded.length) throw new Error('Could not read ECG package file: ' + path);
      var chunk = decodeBase64(encoded);
      if (!chunk.length || chunk.length > wanted || offset + chunk.length > size) {
        throw new Error('Invalid chunk returned for ECG package file: ' + path);
      }
      output.set(chunk, offset);
      offset += chunk.length;
    }
    return output;
  }
  async function fetchEcgAsset(url, options) {
    var path = normalizeAssetPath(url);
    if (!path) {
      var raw = String(url && url.url || url);
      if (/assets\/(models|ecg-cases)\//.test(raw)) {
        return new Response('Invalid ECG package asset path.', { status:404 });
      }
      return fetch(url, options || {});
    }
    try {
      var bytes = await readInstalledFile(path, options && options.signal);
      var type = /\.json$/i.test(path) ? 'application/json' :
        /\.(jpg|jpeg)$/i.test(path) ? 'image/jpeg' :
        /\.png$/i.test(path) ? 'image/png' :
        /\.webp$/i.test(path) ? 'image/webp' : 'application/octet-stream';
      return new Response(bytes, {
        status:200,
        headers:{ 'Content-Type':type, 'Content-Length':String(bytes.byteLength) }
      });
    } catch (error) {
      if (error && error.name === 'AbortError') throw error;
      return new Response(String(error && error.message || error), {
        status:404, headers:{ 'Content-Type':'text/plain; charset=utf-8' }
      });
    }
  }
  async function prepareAssets() {
    if (prepared) return true;
    if (preparePromise) return preparePromise;
    preparePromise = (async function () {
      for (var i = 0; i < IMAGE_PATHS.length; i++) {
        var path = IMAGE_PATHS[i];
        if (imageUrls[path]) continue;
        var bytes = await readInstalledFile(path);
        imageUrls[path] = URL.createObjectURL(new Blob([bytes], { type:'image/jpeg' }));
      }
      prepared = true;
      return true;
    })();
    try { return await preparePromise; }
    finally { preparePromise = null; }
  }
  window.__shbEcgFetch = fetchEcgAsset;
  window.__shbEcgPrepareAssets = prepareAssets;
  window.__shbEcgAssetUrl = function (path) { return imageUrls[String(path)] || String(path); };
  window.__shbEcgAssets = Object.freeze({
    chunkBytes:CHUNK_BYTES, resolvePath:normalizeAssetPath, fetch:fetchEcgAsset,
    readFile:readInstalledFile, prepare:prepareAssets,
    dispose:function () {
      Object.keys(imageUrls).forEach(function (key) { try { URL.revokeObjectURL(imageUrls[key]); } catch (_) {} });
      imageUrls = Object.create(null); prepared = false; preparePromise = null;
    }
  });
})();