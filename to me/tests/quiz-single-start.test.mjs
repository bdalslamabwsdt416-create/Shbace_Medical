import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const feature = readFileSync(new URL("../js/09-app-features-v6.js", import.meta.url), "utf8");
const core = readFileSync(new URL("../css/bundle-core.css", import.meta.url), "utf8");
const late = readFileSync(new URL("../css/bundle-late.css", import.meta.url), "utf8");

function between(source, start, end) {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from);
  assert.ok(from >= 0 && to > from, "expected source block: " + start);
  return source.slice(from, to);
}

test("Quiz setup exposes one Start button and removes the saved-status and confirm action", () => {
  const view = between(feature, "quizView=function(){", "const shuffle=");
  assert.equal((view.match(/id="qcd-start"/g) || []).length, 1);
  assert.match(view, /onclick="qzStart\(\)"/);
  assert.doesNotMatch(view, /qcd-apply|qcd-status|qcApplyDraft|Confirm my choices|Settings are saved/);
  assert.match(view, /Choose your question sources and quiz settings, then start when you are ready\./);
});

test("Start commits the current draft, saves it, and then creates the quiz session", () => {
  const commit = feature.match(/function qcdCommitDraft\(\)\{[\s\S]*?\n\}/);
  assert.ok(commit, "internal draft commit must exist");
  assert.match(commit[0], /if\(!pool\.length\)return false/);
  assert.match(commit[0], /QC=qzClone\(QCD\);qcSave\(\)/);
  assert.match(commit[0], /return true/);

  const start = between(feature, "window.qzStart=function(){", "window.qzResume=function");
  assert.ok(start.indexOf("if(!qcdCommitDraft())") >= 0);
  assert.ok(start.indexOf("if(!qcdCommitDraft())") < start.indexOf("const pool=qzPool(QC)"));
  assert.ok(start.indexOf("qcSave();qzSave();qzPal=false;") < start.indexOf("qzNavigate('quizrun')"));
  assert.doesNotMatch(start, /QCD_DIRTY|Confirm your choices|qcd-status|qcApplyDraft/);
});

test("The sticky Start action has no bottom safe-area padding or app-scroll gap on phones", () => {
  assert.match(core, /\.qcd-start-wrap\{padding:0;\}/);
  assert.doesNotMatch(core, /qcd-apply|qcd-status/);
  assert.match(late, /\.phone \.app-scroll \.qcd-start-wrap\{position:sticky;bottom:0;z-index:4/);
  assert.match(late, /\.phone \.app-scroll \.qcd-start-wrap\{[^}]*margin:0!important;padding:0!important/);
  assert.match(late, /\.phone \.app-scroll \.qcd-start-wrap #qcd-start\{display:flex;width:100%;min-height:56px;margin:0!important\}/);
  assert.match(late, /\.phone \.app-scroll:has\(\.qcd-start-wrap\)\{padding-bottom:0!important\}/);
  assert.doesNotMatch(late, /qcd-confirm/);
});
