import assert from "node:assert/strict";
import { createHash, webcrypto } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import test from "node:test";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const read = (path) => readFileSync(resolve(root, path), "utf8");
const managerSource = read("js/58-chrome-library-packs.js");
const index = read("index.html");
const ecg = read("js/56-android-ecg-library.js");
const auscultation = read("js/55-android-auscultation-library.js");
const build = read("scripts/build-pwa.mjs");

function digest(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}
function createBrowserRuntime(manifest, fileMap) {
  const stored = new Map();
  const handlers = Object.create(null);
  const local = new Map();
  const cache = {
    async match(key) {
      const response = stored.get(String(key));
      return response ? response.clone() : undefined;
    },
    async put(key, response) {
      stored.set(String(key), response.clone());
    }
  };
  const cacheStorage = { open: async () => cache };
  const localStorage = {
    getItem(key) { return local.has(key) ? local.get(key) : null; },
    setItem(key, value) { local.set(key, String(value)); }
  };
  const fetchMock = async (url) => {
    const value = String(url);
    if (value.endsWith("/ecg/manifest.json")) {
      return new Response(JSON.stringify(manifest), { status:200, headers:{ "Content-Type":"application/json" } });
    }
    if (value.endsWith("/auscultation/heart/manifest.json")) {
      return new Response(JSON.stringify(manifest), { status:200, headers:{ "Content-Type":"application/json" } });
    }
    const entry = Object.entries(fileMap).find(([path]) => value.endsWith("/" + path.split("/").map(encodeURIComponent).join("/")));
    if (!entry) return new Response("Not found", { status:404 });
    return new Response(entry[1], { status:200 });
  };
  const window = {
    __SHBACE_CHROME_PWA__:true,
    Capacitor:null,
    ShbaceNative:null,
    fetch:fetchMock,
    crypto:webcrypto,
    caches:cacheStorage,
    location:{ origin:"https://shbace.test" },
    dispatchEvent(event) {
      for (const handler of handlers[event.type] || []) handler(event);
      return true;
    },
    addEventListener(type, handler) {
      (handlers[type] ||= []).push(handler);
    }
  };
  const context = vm.createContext({
    window, localStorage, fetch:fetchMock, crypto:webcrypto, URL, Response, Blob,
    DOMException, CustomEvent:class CustomEvent { constructor(type, init) { this.type=type; this.detail=init && init.detail; } },
    console
  });
  vm.runInContext(managerSource, context, { filename:"58-chrome-library-packs.js" });
  return { window, stored };
}
function waitForPackResult(window, eventName) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Timed out waiting for " + eventName)), 3000);
    window.addEventListener(eventName, (event) => {
      if (event.detail && (event.detail.status === "installed" || event.detail.status === "error")) {
        clearTimeout(timer);
        resolve(event.detail);
      }
    });
  });
}

test("Chrome loads the package manager before ECG and auscultation; the app build includes all browser adapters", () => {
  const manager = index.indexOf('data-src="js/58-chrome-library-packs.js"');
  const auscultationIndex = index.indexOf('data-src="js/55-android-auscultation-library.js');
  const ecgIndex = index.indexOf('data-src="js/56-android-ecg-library.js');
  assert.ok(manager >= 0 && manager < auscultationIndex && manager < ecgIndex);
  for (const path of [
    "js/58-chrome-library-packs.js",
    "js/ecg/web-assets.js",
    "js/auscultation/heart/web-assets.js",
    "js/auscultation/lung/web-assets.js"
  ]) assert.ok(build.includes('"' + path + '"'), "build must require " + path);
});

test("the existing ECG and auscultation routes accept the Chrome bridge without replacing the native APK bridge", () => {
  assert.match(ecg, /window\.ShbaceNative\s*\|\|\s*\(window\.__SHBACE_CHROME_PWA__/);
  assert.match(ecg, /window\.ShbaceNative\s*\?\s*'js\/ecg\/native-assets\.js'\s*:\s*'js\/ecg\/web-assets\.js'/);
  assert.match(auscultation, /var nativeBridge = window\.ShbaceNative/);
  assert.match(auscultation, /var webBridge = !nativeBridge && window\.__SHBACE_CHROME_PWA__/);
  assert.match(auscultation, /window\.ShbaceNative\s*\?\s*'native-assets\.js/);
  assert.match(auscultation, /'web-assets\.js\?v=chrome-web-pack-1'/);
});

test("the Chrome ECG package download verifies SHA-256 and makes the asset available offline", async () => {
  const bytes = new Uint8Array([1, 4, 9, 16, 25]);
  const path = "assets/ecg-cases/test.jpg";
  const manifest = {
    schema:"shbace-ecg-pack-v1", packageId:"ecg-complete", version:"test-1",
    fileCount:1, totalBytes:bytes.byteLength,
    files:[{ path, bytes:bytes.byteLength, sha256:digest(bytes) }]
  };
  const runtime = createBrowserRuntime(manifest, { [path]:bytes });
  const resultPromise = waitForPackResult(runtime.window, "shbace-ecg-pack-result");
  assert.equal(runtime.window.__SHBACE_WEB_PACKS__.startEcgPackDownload(), true);
  const result = await resultPromise;
  assert.equal(result.status, "installed");
  assert.equal(JSON.parse(runtime.window.__SHBACE_WEB_PACKS__.getEcgPackState()).installed, true);
  const saved = await runtime.window.__SHBACE_WEB_PACKS__.fetchAsset("ecg-complete", path);
  assert.equal(saved.status, 200);
  assert.deepEqual(new Uint8Array(await saved.arrayBuffer()), bytes);
});

test("a corrupted browser download is rejected and never marked installed", async () => {
  const bytes = new Uint8Array([2, 3, 5, 7]);
  const path = "assets/ecg-cases/corrupt.jpg";
  const manifest = {
    schema:"shbace-ecg-pack-v1", packageId:"ecg-complete", version:"test-2",
    fileCount:1, totalBytes:bytes.byteLength,
    files:[{ path, bytes:bytes.byteLength, sha256:"0".repeat(64) }]
  };
  const runtime = createBrowserRuntime(manifest, { [path]:bytes });
  const resultPromise = waitForPackResult(runtime.window, "shbace-ecg-pack-result");
  assert.equal(runtime.window.__SHBACE_WEB_PACKS__.startEcgPackDownload(), true);
  const result = await resultPromise;
  assert.equal(result.status, "error");
  assert.match(result.error, /SHA-256 verification failed/);
  assert.equal(JSON.parse(runtime.window.__SHBACE_WEB_PACKS__.getEcgPackState()).installed, false);
});

test("Heart and Lung downloads have independent Chrome package state", async () => {
  const bytes = new Uint8Array([8, 6, 7, 5, 3, 0, 9]);
  const path = "audio-library/example.mp3";
  const manifest = {
    schema:"shbace-auscultation-pack-v1", packageId:"auscultation-heart", system:"heart",
    version:"test-heart", fileCount:1, totalBytes:bytes.byteLength,
    files:[{ path, bytes:bytes.byteLength, sha256:digest(bytes) }]
  };
  const runtime = createBrowserRuntime(manifest, { [path]:bytes });
  const resultPromise = waitForPackResult(runtime.window, "shbace-auscultation-pack-result");
  assert.equal(runtime.window.__SHBACE_WEB_PACKS__.startAuscultationPackDownload("heart"), true);
  const result = await resultPromise;
  assert.equal(result.status, "installed");
  assert.equal(JSON.parse(runtime.window.__SHBACE_WEB_PACKS__.getAuscultationPackState("heart")).installed, true);
  assert.equal(JSON.parse(runtime.window.__SHBACE_WEB_PACKS__.getAuscultationPackState("lung")).installed, false);
});
