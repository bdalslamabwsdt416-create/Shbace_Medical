import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import test from "node:test";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = path => readFileSync(resolve(root, path), "utf8");
const historySource = read("js/10-history-sync.js");

function createHistoryHarness() {
  const globalListeners = new Map();
  const documentListeners = new Map();
  const entries = [];
  let index = -1;
  const scroller = { scrollTop: 0, querySelector: () => null };
  const phoneContent = {
    scrollTop: 0,
    querySelector: selector => selector === ".app-scroll" ? scroller : null
  };
  const history = {
    get state() { return index >= 0 ? entries[index] : null; },
    replaceState(state) {
      if (index < 0) {
        entries.push(state);
        index = 0;
      } else {
        entries[index] = state;
      }
    },
    pushState(state) {
      entries.splice(index + 1);
      entries.push(state);
      index = entries.length - 1;
    },
    back() {
      if (index <= 0) return;
      index -= 1;
      const event = { state: entries[index] };
      (globalListeners.get("popstate") || []).forEach(fn => fn(event));
    },
    get entries() { return entries.slice(); },
    get index() { return index; }
  };
  const document = {
    getElementById: id => id === "phoneContent" ? phoneContent : null,
    querySelector: selector => selector === "#phoneContent .app-scroll" ? scroller : null,
    addEventListener(type, fn) {
      if (!documentListeners.has(type)) documentListeners.set(type, []);
      documentListeners.get(type).push(fn);
    }
  };
  const window = {
    __SHB_PED_COLLECTION__: "",
    scrollY: 0,
    scrollTo(_x, y) { this.scrollY = Number(y) || 0; },
    __shbSetPedCollection(value) { this.__SHB_PED_COLLECTION__ = String(value || ""); }
  };
  const context = {
    window, history, document, mode: "app", slide: "home", appPage: "subjects",
    setModeUI() {},
    renderSlide() {},
    renderAppDemo() { scroller.scrollTop = 0; },
    addEventListener(type, fn) {
      if (!globalListeners.has(type)) globalListeners.set(type, []);
      globalListeners.get(type).push(fn);
    },
    requestAnimationFrame(fn) { fn(); },
    setTimeout(fn) { fn(); }
  };
  Object.defineProperty(window, "renderAppDemo", {
    configurable: true,
    get() { return context.renderAppDemo; },
    set(value) { context.renderAppDemo = value; }
  });
  Object.defineProperty(window, "renderSlide", {
    configurable: true,
    get() { return context.renderSlide; },
    set(value) { context.renderSlide = value; }
  });
  window.openPediatricCollections = function () {
    window.__SHB_PED_COLLECTION__ = "";
    context.appPage = "specialties";
    context.renderAppDemo();
  };
  vm.runInNewContext(historySource, context, { filename: "10-history-sync.js" });
  const render = () => context.renderAppDemo();
  const scroll = value => {
    scroller.scrollTop = value;
    (globalListeners.get("scroll") || []).forEach(fn => fn({ target: scroller }));
    (documentListeners.get("scroll") || []).forEach(fn => fn({ target: scroller }));
  };
  return { context, window, history, scroller, render, scroll };
}

test("one Back returns from a bank's question screen to its system list and then to the bank picker", () => {
  const h = createHistoryHarness();
  h.render(); // Home
  h.context.appPage = "specialties";
  h.render(); // Bank picker
  h.scroll(264); // Preserve the bank-picker scroll offset.
  h.window.__SHB_PED_COLLECTION__ = "allonce";
  h.render(); // Selected bank's systems screen
  h.scroll(186);
  h.context.appPage = "questions"; // This bank opens questions directly from a system.
  h.render();

  assert.equal(h.window.__SHBACE_HISTORY_BACK__(), true);
  assert.equal(h.context.appPage, "specialties");
  assert.equal(h.window.__SHB_PED_COLLECTION__, "allonce");
  assert.equal(h.scroller.scrollTop, 186, "the system-list offset is restored");

  assert.equal(h.window.__SHBACE_HISTORY_BACK__(), true);
  assert.equal(h.context.appPage, "specialties");
  assert.equal(h.window.__SHB_PED_COLLECTION__, "");
  assert.equal(h.scroller.scrollTop, 264, "the original bank-picker offset is restored");
});

test("leaving the bank picker discards the forward bank entry instead of reopening it", () => {
  const h = createHistoryHarness();
  h.render();
  h.context.appPage = "specialties";
  h.render();
  h.window.__SHB_PED_COLLECTION__ = "clinicalcase";
  h.render();
  h.context.appPage = "questions";
  h.render();

  h.window.__SHBACE_HISTORY_BACK__();
  h.window.__SHBACE_HISTORY_BACK__();
  assert.equal(h.context.appPage, "specialties");
  assert.equal(h.window.__SHB_PED_COLLECTION__, "");

  // The real collection-picker Back fallback navigates to Home, which pushes
  // a fresh entry and discards the old bank page in the browser's forward branch.
  h.context.appPage = "subjects";
  h.render();
  assert.equal(h.history.index, h.history.entries.length - 1);
  h.history.back();
  assert.equal(h.context.appPage, "specialties");
  assert.equal(h.window.__SHB_PED_COLLECTION__, "");
  assert.notEqual(h.history.state.c, "clinicalcase");
});

test("bank Back uses browser history and clears AI-bank-local state when the picker is restored", () => {
  const ai = read("js/43-ai-bank-engine-adapter.js");
  const backWrapper = ai.slice(ai.lastIndexOf("var legacyCollectionNavBack="));
  assert.match(backWrapper, /selected&&typeof window\.__SHBACE_HISTORY_BACK__==='function'&&window\.__SHBACE_HISTORY_BACK__\(\)/);
  assert.match(backWrapper, /if\(collectionOverlayOpen\(\)\)return typeof legacyCollectionNavBack/);
  assert.match(backWrapper, /function collectionOverlayOpen\(\)/);
  assert.match(ai, /var baseOpenPediatricCollections=window\.openPediatricCollections/);
  assert.match(ai, /currentBank='';currentSystem='';B\.setActiveBank\('all'\)/);
  const integration = read("js/41-collections-integration.js");
  assert.match(integration, /!st\.__shbacePickerRestored/);
  assert.match(historySource, /history\.back\(\)/);
  assert.match(historySource, /restoreScroll\(st\.scroll\)/);
  assert.match(historySource, /appY:host&&host!==phone\?Number\(host\.scrollTop\)\|\|0:null/);
});

test("Heart and Lung selected listening point share a frameless mobile viewer with comfortable text inset", () => {
  const css = read("js/auscultation/shbace-integrated.css");
  assert.match(css, /@media\(max-width:540px\)[\s\S]*?\.viewer-card\.library-viewer,[\s\S]*?border:0!important/);
  assert.match(css, /\.selected-callout\{[\s\S]*?padding:16px 18px 18px!important/);
  for (const path of ["js/auscultation/heart/index.html", "js/auscultation/lung/index.html"]) {
    assert.match(read(path), /class="viewer-card library-viewer"/);
  }
  const runtime = read("js/55-android-auscultation-library.js");
  assert.match(runtime, /shbace-integrated\.css\?v=7/);
});
