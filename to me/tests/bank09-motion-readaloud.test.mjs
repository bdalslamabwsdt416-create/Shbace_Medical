import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = path => readFileSync(resolve(root, path), "utf8");
const features = read("js/09-app-features-v6.js");
const collections = read("js/35-pediatrics-collections.js");
const motion = read("js/17-motion-v2.js");
const androidJs = read("js/30-android-enhancements.js");
const native = readFileSync(resolve(root, "../android/app/src/main/java/com/shbace/medical/ShbaceNative.java"), "utf8");

test("Al-Joaki Topics are scoped to the active collection, so Bank 09 headings do not leak", () => {
  assert.match(features, /function topicRowsForCurrentCollection\(sp\)/);
  assert.match(features, /bankOf\(q\)===selected/);
  assert.match(features, /topicRowsForCurrentCollection\(sp\)/);
  assert.match(features, /const totalQuestions=rows\.reduce/);
  assert.match(features, /entry\.questions/);
});

test("Urology is hidden only from Al-Joaki Other systems and remains available to Nelson", () => {
  assert.match(collections, /soon=rows\.filter\(x=>x\.count===0&&x\.id!=='urology'\)/);
  assert.match(collections, /function nelsonSystemsView\(\)/);
  assert.match(collections, /nelsonQuestions\(\)\.filter\(q=>q\.spec===s\[0\]\)/);
});

test("Topic navigation uses the standard fade/slide rather than stretching a cloned topic card", () => {
  assert.doesNotMatch(motion, /topicPending|topicOrigin|pg-topic-card|overlay\.animate/);
  assert.doesNotMatch(motion, /scale\([^)]*(?:sx|sy|tw|th)/);
  assert.match(motion, /pg-in-r/);
  assert.doesNotMatch(motion, /pg-out-l|pg-out-r|cloneNode/);
});

test("Android Read aloud toggles and resets from real native TTS lifecycle callbacks", () => {
  assert.match(androidJs, /function setReadAloudButton\(button, speaking\)/);
  assert.match(androidJs, /'Stop reading'/);
  assert.match(androidJs, /'shbace-speech-state'/);
  assert.match(androidJs, /activeReadButton === button/);
  assert.match(androidJs, /stopCurrentReadAloud\(true\)/);
  assert.match(androidJs, /activeReadButton && !activeReadButton\.isConnected/);
  assert.match(native, /setOnUtteranceProgressListener/);
  assert.match(native, /onStart\(String utteranceId\)/);
  assert.match(native, /onDone\(String utteranceId\)/);
  assert.match(native, /onError\(String utteranceId\)/);
  assert.match(native, /onStop\(String utteranceId, boolean interrupted\)/);
  assert.match(native, /notifySpeechState\(utteranceId, speaking\)/);
  assert.match(native, /speechSequence\.incrementAndGet\(\)/);
});
