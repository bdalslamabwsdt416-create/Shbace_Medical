/* Browser adapter for the verified Chrome ECG package. */
(function () {
  'use strict';
  var packs = window.__SHBACE_WEB_PACKS__;
  if (!packs || window.ShbaceNative || window.__shbEcgAssets) return;
  var PACKAGE = 'ecg-complete';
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
    catch (_) { var error = new Error('The operation was aborted.'); error.name = 'AbortError'; return error; }
  }
  function normalizeAssetPath(url) {
    var parsed, path;
    try { parsed = new URL(String(url && url.url || url), document.baseURI); path = decodeURIComponent(parsed.pathname || ''); }
    catch (_) { return ''; }
    var marker = path.indexOf('/assets/');
    if (marker >= 0) path = path.slice(marker + 1);
    else if (path.indexOf('assets/') === 0) path = path;
    else return '';
    path = path.replace(/^\/+/, '').replace(/\\/g, '/');
    if (path.indexOf('\\') >= 0 || path.indexOf(':') >= 0 || path.indexOf('?') >= 0 ||
        path.indexOf('#') >= 0 || path.indexOf('%') >= 0 || /[\u0000-\u001f]/.test(path)) return '';
    if (path.indexOf('assets/models/') !== 0 && path.indexOf('assets/ecg-cases/') !== 0) return '';
    if (path.split('/').some(function (part) { return !part || part === '.' || part === '..'; })) return '';
    return path;
  }
  async function fetchEcgAsset(url, options) {
    var path = normalizeAssetPath(url);
    if (!path) {
      var raw = String(url && url.url || url);
      if (/assets\/(models|ecg-cases)\//.test(raw)) return new Response('Invalid ECG package asset path.', { status:404 });
      return fetch(url, options || {});
    }
    if (options && options.signal && options.signal.aborted) throw abortError();
    try { return await packs.fetchAsset(PACKAGE, path, options || {}); }
    catch (error) {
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
        var response = await packs.fetchAsset(PACKAGE, path);
        if (!response.ok) throw new Error('ECG image is missing from the verified offline package: ' + path);
        var bytes = await response.arrayBuffer();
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
    prepare:prepareAssets,
    dispose:function () {
      Object.keys(imageUrls).forEach(function (key) { try { URL.revokeObjectURL(imageUrls[key]); } catch (_) {} });
      imageUrls = Object.create(null); prepared = false; preparePromise = null;
    }
  });
})();