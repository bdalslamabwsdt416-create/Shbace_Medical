import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import test from "node:test";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const historySource = readFileSync(resolve(root, "js/10-history-sync.js"), "utf8");
const androidSource = readFileSync(resolve(root, "js/31-android-v13.js"), "utf8");

test("Android Back prefers the route-aware history before the legacy page stack", () => {
  const match = androidSource.match(/window\.navBack=function\(\)\{([\s\S]*?)\n\};/);
  assert.ok(match, "Android navBack must be defined");
  const historyAt = match[1].indexOf("window.__SHBACE_HISTORY_BACK__");
  const stackAt = match[1].indexOf("stack.length?stack.pop():null");
  assert.ok(historyAt >= 0, "Back must consult the route-aware history API");
  assert.ok(stackAt > historyAt, "a stale in-memory page stack must not override browser history");
});

function createRuntime() {
  const windowListeners = {};
  const documentListeners = {};
  const scroller = { scrollTop: 0 };
  const phone = {
    scrollTop: 0,
    querySelector(selector) { return selector === ".app-scroll" ? scroller : null; }
  };
  const document = {
    documentElement: phone,
    scrollingElement: phone,
    getElementById(id) { return id === "phoneContent" ? phone : null; },
    querySelector(selector) {
      return selector === "#phoneContent .app-scroll" ? scroller : null;
    },
    addEventListener(type, fn) {
      (documentListeners[type] ||= []).push(fn);
    }
  };
  let historyEntries = [];
  let historyIndex = -1;
  const history = {
    get state() { return historyIndex >= 0 ? historyEntries[historyIndex] : null; },
    pushState(state) {
      historyEntries = historyEntries.slice(0, historyIndex + 1);
      historyEntries.push(state);
      historyIndex = historyEntries.length - 1;
    },
    replaceState(state) {
      if (historyIndex < 0) {
        historyEntries = [state];
        historyIndex = 0;
      } else {
        historyEntries[historyIndex] = state;
      }
    },
    back() {
      if (historyIndex <= 0) return;
      historyIndex -= 1;
      const event = { state: historyEntries[historyIndex] };
      (windowListeners.popstate || []).forEach(fn => fn(event));
    },
    entries() { return historyEntries.slice(); }
  };
  let activeCollection = "";
  let activeSystem = "";
  const qs = { spec: "all", topic: 0, filter: "all", tag: "all", idx: 0, view: "all", lim: 30 };
  const window = {
    scrollY: 0,
    __SHB_PED_COLLECTION__: "",
    __SHB_BRIDGE: { qs },
    addEventListener(type, fn) {
      (windowListeners[type] ||= []).push(fn);
    },
    scrollTo(x, y) { this.scrollY = Number(y) || 0; },
    __shbSetPedCollection(which, systemName) {
      activeCollection = String(which || "");
      activeSystem = activeCollection === "previous" ? String(systemName || "") : "";
      this.__SHB_PED_COLLECTION__ = activeCollection;
      return activeCollection;
    }
  };
  Object.defineProperty(window, "__SHB_PED_COLLECTION_SYSTEM__", {
    configurable: true,
    get() { return activeSystem; }
  });
  let context;
  context = vm.createContext({
    window,
    document,
    history,
    mode: "app",
    slide: 0,
    appPage: "specialties",
    renderAppDemo() {},
    renderSlide() {},
    setModeUI() {
      if (context.mode === "app") context.renderAppDemo();
    },
    addEventListener(type, fn) { window.addEventListener(type, fn); },
    requestAnimationFrame(fn) { fn(); },
    setTimeout(fn) { fn(); return 1; }
  });
  window.renderAppDemo = (...args) => context.renderAppDemo(...args);
  vm.runInContext(historySource, context, { filename: "10-history-sync.js" });
  return {
    context, window, history, qs, scroller,
    get activeCollection() { return activeCollection; },
    get activeSystem() { return activeSystem; }
  };
}

test("Previous Questions Back restores the same system, Topics page and saved scroll position", () => {
  const runtime = createRuntime();
  const { context, window, history, qs, scroller } = runtime;

  // Initial collection chooser.
  context.renderAppDemo();
  // Select Faculty Previous Questions; the route remains specialties but the collection changes.
  window.__shbSetPedCollection("previous", "");
  qs.spec = "exams";
  context.renderAppDemo();
  // Select the medical system and enter its Topics list.
  window.__shbSetPedCollection("previous", "Endocrinology");
  context.appPage = "topics";
  qs.spec = "exams";
  qs.topic = 0;
  context.renderAppDemo();
  scroller.scrollTop = 386;
  // Open one topic's questions.
  context.appPage = "questions";
  qs.topic = 118;
  context.renderAppDemo();

  const entries = history.entries();
  assert.equal(entries.length, 4, "history must distinguish the collection chooser, system list, Topics and Questions");
  assert.equal(entries[2].p, "topics");
  assert.equal(entries[2].c, "previous");
  assert.equal(entries[2].cs, "Endocrinology");
  assert.equal(entries[2].q.spec, "exams");
  assert.equal(entries[2].q.topic, 0);
  assert.equal(entries[2].scroll.appY, 386);

  assert.equal(window.__SHBACE_HISTORY_BACK__(), true);
  assert.equal(context.appPage, "topics");
  assert.equal(runtime.activeCollection, "previous");
  assert.equal(runtime.activeSystem, "Endocrinology");
  assert.equal(qs.spec, "exams");
  assert.equal(qs.topic, 0);
  assert.equal(scroller.scrollTop, 386, "the same Topics scroll offset must be restored");

  // The second Back returns to the Previous Questions medical-system list.
  assert.equal(window.__SHBACE_HISTORY_BACK__(), true);
  assert.equal(context.appPage, "specialties");
  assert.equal(runtime.activeCollection, "previous");
  assert.equal(runtime.activeSystem, "");
  // The third Back returns to the collection chooser, not a stale Topics/system route.
  assert.equal(window.__SHBACE_HISTORY_BACK__(), true);
  assert.equal(context.appPage, "specialties");
  assert.equal(runtime.activeCollection, "");
});

test("History Back refuses to leave the current mode", () => {
  const runtime = createRuntime();
  const { context, window } = runtime;
  context.renderAppDemo();
  context.mode = "preview";
  context.slide = 2;
  context.renderSlide();
  assert.equal(window.__SHBACE_HISTORY_BACK__(), false);
  assert.equal(context.mode, "preview");
  assert.equal(context.slide, 2);
});
