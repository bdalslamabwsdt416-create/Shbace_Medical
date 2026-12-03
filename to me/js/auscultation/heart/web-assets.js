/* Browser adapter for the verified Chrome heart Auscultation package. */
(function () {
  'use strict';
  var packs = window.__SHBACE_WEB_PACKS__;
  var SYSTEM = 'heart';
  var PACKAGE = 'auscultation-' + SYSTEM;
  var ROOT = '/js/auscultation/' + SYSTEM + '/';
  if (!packs || window.ShbaceNative || (window.__shbAuscultationAssets && window.__shbAuscultationAssets.system === SYSTEM)) return;

  function relativeAssetPath(url) {
    var parsed, path;
    try { parsed = new URL(String(url && url.url || url), document.baseURI); path = decodeURIComponent(parsed.pathname || ''); }
    catch (_) { return ''; }
    var at = path.indexOf(ROOT);
    if (at >= 0) path = path.slice(at + ROOT.length);
    else if (path.charAt(0) === '/') return '';
    path = path.replace(/^\/+/, '').replace(/\\/g, '/');
    if (path.indexOf('\\') >= 0 || path.indexOf(':') >= 0 || path.indexOf('?') >= 0 ||
        path.indexOf('#') >= 0 || path.indexOf('%') >= 0 || /[\u0000-\u001f]/.test(path)) return '';
    if (path !== 'audio-catalog.json' && path.indexOf('assets/models/') !== 0 &&
        path.indexOf('audio-library/') !== 0) return '';
    if (path.split('/').some(function (part) { return !part || part === '.' || part === '..'; })) return '';
    return path;
  }
  async function fetchAuscultationAsset(url, options) {
    var path = relativeAssetPath(url);
    if (!path) return fetch(url, options || {});
    if (options && options.signal && options.signal.aborted) {
      try { throw new DOMException('The operation was aborted.', 'AbortError'); }
      catch (error) { if (error && error.name === 'AbortError') throw error; }
    }
    try { return await packs.fetchAsset(PACKAGE, path, options || {}); }
    catch (error) {
      if (error && error.name === 'AbortError') throw error;
      return new Response(String(error && error.message || error), {
        status:404, headers:{ 'Content-Type':'text/plain; charset=utf-8' }
      });
    }
  }
  window.__shbAuscultationFetch = fetchAuscultationAsset;
  window.__shbAuscultationAssets = Object.freeze({
    system:SYSTEM, resolvePath:relativeAssetPath, fetch:fetchAuscultationAsset,
    fetchAsset:function (path, options) { return packs.fetchAsset(PACKAGE, path, options || {}); }
  });
})();