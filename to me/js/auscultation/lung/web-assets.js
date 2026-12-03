/* Browser adapter for the verified Chrome lung Auscultation package. */
(function () {
  'use strict';
  var packs = window.__SHBACE_WEB_PACKS__;
  var SYSTEM = 'lung';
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
      var abort = new Error('The operation was aborted.');
      abort.name = 'AbortError';
      throw abort;
    }
    /* The lung scene shares a renderer that also requests the optional detailed
       valve-heart mesh. That mesh is hidden in lung mode and is not part of the
       lung package, so provide an empty model in the same manifest/data format. */
    if (path === 'assets/models/valve-heart.json') {
      return new Response(JSON.stringify({ bytes:12, meshes:[] }), {
        status:200, headers:{ 'Content-Type':'application/json' }
      });
    }
    if (path === 'assets/models/valve-heart.bin') {
      return new Response(new Uint8Array(12), {
        status:200, headers:{ 'Content-Type':'application/octet-stream' }
      });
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